"""Demo sales and inventory share one atomic MongoDB document."""

import hashlib
import json
import secrets
from collections import Counter
from collections.abc import Callable
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from typing import Any

from fastapi import HTTPException
from pymongo.errors import DocumentTooLarge, DuplicateKeyError, WriteError

from backend.models.dates import DateRange
from backend.repositories.connections import Connections
from backend.repositories.mongo import Document, normalize
from backend.shop.presentation import apply_presentation, catalog_data
from backend.shop.models import (
    Account, CatalogEdit, Checkout, Department, DepartmentEdit, DemoStats, Fulfillment, RecommendationSettings, ShopOrder, ShopProduct,
)

STATE = "storefront"


def minor(value: Any) -> int:
    return int((Decimal(str(value)) * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def receipt(order: Document) -> ShopOrder:
    return ShopOrder.model_validate({**order, "graph_synced": order.get("synced_revision", 0) == order["revision"]})


class ShopLedger:
    def __init__(self, connections: Connections):
        self.documents = connections.documents
        self.db = connections.shop_documents

    def snapshot(self) -> Document:
        return self.db.ledger.find_one({"_id": STATE}) or {"_id": STATE, "version": 0}

    def ensure_workspace(self) -> None:
        try:
            self.db.ledger.update_one({"_id": STATE}, {"$setOnInsert": {"version": 0}}, upsert=True)
        except DuplicateKeyError:
            pass

    def mutate[T](self, prepare: Callable[[Document], tuple[Document, T]]) -> T:
        self.ensure_workspace()
        for _ in range(12):
            state = self.snapshot()
            operations, result = prepare(state)
            if not operations:
                return result
            counter = operations.setdefault("$inc", {})
            counter["version"] = 1
            try:
                applied = self.db.ledger.update_one({"_id": STATE, "version": state["version"]}, operations)
            except (DocumentTooLarge, WriteError) as error:
                if getattr(error, "code", 10334) not in {10334, 17419}:
                    raise
                raise HTTPException(507, "The local demo ledger has reached its storage capacity") from None
            if applied.modified_count:
                return result
        raise HTTPException(409, "Inventory changed while saving. Please retry.")

    def departments(self, state: Document | None = None) -> dict[str, Department]:
        state = self.snapshot() if state is None else state
        rows = {row["category_id"]: row for row in self.documents.categories.find({}, {"_id": 0})}
        for key, fields in state.get("departments", {}).items():
            rows.setdefault(key, {"category_id": key, "custom": True}).update(fields)
        return {key: Department(**row) for key, row in rows.items()}

    def edit_department(self, key: str | None, edit: DepartmentEdit) -> Department:
        def prepare(state: Document):
            departments = self.departments(state)
            if key and key not in departments:
                raise HTTPException(404, "Category not found")
            if any(k != key and (row.name.casefold() == edit.name.casefold() or
                                 (row.name_fr or "").casefold() == edit.name_fr.casefold())
                   for k, row in departments.items()):
                raise HTTPException(409, "This name is already in use")
            identifier = key or f"CAT{secrets.randbelow(9_000_000_000) + 1_000_000_000}"
            if not key and identifier in departments:
                raise HTTPException(409, "Please retry")
            fields = edit.model_dump()
            result = (departments[key].model_copy(update=fields) if key else
                      Department(category_id=identifier, custom=True, **fields))
            return {"$set": {f"departments.{identifier}": fields}}, result

        return self.mutate(prepare)

    def delete_reference(self, key: str, *, brand: bool) -> None:
        # Validate references in the same versioned write as catalog edits, including archived SKUs.
        def prepare(state: Document):
            field, attribute = ("brands", "brand_slug") if brand else ("departments", "category_id")
            if key not in state.get(field, {}):
                raise HTTPException(404, "No removable record found")
            if not brand and not self.departments(state)[key].custom:
                raise HTTPException(409, "Protected category")
            if any(getattr(item, attribute) == key for item in self.products(state).values()):
                raise HTTPException(409, "This record is still linked to products")
            return {"$unset": {f"{field}.{key}": ""}}, None

        self.mutate(prepare)

    def products(self, state: Document | None = None) -> dict[str, ShopProduct]:
        state = self.snapshot() if state is None else state
        academic = self.documents.products.find({}, {"_id": 0})
        products = {row["product_id"]: apply_presentation(normalize(row)) for row in academic}
        for product_id, override in state.get("catalog", {}).items():
            products.setdefault(product_id, {"product_id": product_id, "attributes": {}}).update(override)
        sold = state.get("sold", {})
        return {
            key: self.to_product(row, sold.get(key, 0), state)
            for key, row in products.items()
        }

    @staticmethod
    def to_product(row: Document, sold: int, state: Document) -> ShopProduct:
        price = row["price_minor"] if "price_minor" in row else minor(row["price"])
        slug = row.get("brand_slug")
        brand = catalog_data()["brands"].get(slug) or state.get("brands", {}).get(slug, {})
        return ShopProduct.model_validate({
            **row, "brand_name": brand.get("name"),
            "price": price / 100, "price_minor": price, "stock": max(row["stock"] - sold, 0),
        })

    def product(self, product_id: str, state: Document | None = None, *, include_inactive: bool = False) -> ShopProduct:
        state = self.snapshot() if state is None else state
        source = self.documents.products.find_one({"product_id": product_id}, {"_id": 0})
        override = state.get("catalog", {}).get(product_id)
        if not source and not override:
            raise HTTPException(404, "Product not found")
        row = {**apply_presentation({"product_id": product_id, "attributes": {}, **normalize(source or {})}), **(override or {})}
        product = self.to_product(row, state.get("sold", {}).get(product_id, 0), state)
        if not product.active and not include_inactive:
            raise HTTPException(404, "Product not found")
        return product

    def edit_product(self, product_id: str | None, edit: CatalogEdit) -> ShopProduct:
        if edit.brand_id and not self.documents.brands.find_one({"brand_id": edit.brand_id}, {"_id": 1}):
            raise HTTPException(422, "Choose an existing brand")
        if not edit.brand_slug and not edit.brand_id:
            raise HTTPException(422, "Choose an existing storefront brand")
        key = product_id or f"SP{secrets.token_hex(6)}"

        def prepare(state: Document) -> tuple[Document, ShopProduct]:
            if edit.category_id not in self.departments(state):
                raise HTTPException(422, "Choose an existing category")
            if edit.brand_slug and edit.brand_slug not in catalog_data()["brands"] and edit.brand_slug not in state.get("brands", {}):
                raise HTTPException(422, "Choose an existing storefront brand")
            current = self.product(key, state, include_inactive=True) if product_id else None
            if current and current.image and (
                current.category_id != edit.category_id or
                (edit.brand_slug and edit.brand_slug != current.brand_slug)
            ):
                raise HTTPException(409, "Keep the original brand and category for catalog images")
            sold = state.get("sold", {}).get(key, 0)
            override = {
                **edit.model_dump(exclude_none=True), "stock": edit.stock + sold,
                "brand_id": current.brand_id if current and current.image else edit.brand_id or f"store:{edit.brand_slug}",
                "published_at": current.published_at if current else datetime.now(timezone.utc),
            }
            # Return the same merged view as GET, including when a previous override is removed.
            state.setdefault("catalog", {})[key] = override
            product = self.product(key, state, include_inactive=True)
            return {"$set": {f"catalog.{key}": override}}, product

        return self.mutate(prepare)

    def checkout(self, account: Account, request: Checkout) -> Document:
        signature = hashlib.sha256(json.dumps(request.model_dump(mode="json"), sort_keys=True).encode()).hexdigest()
        key = str(request.request_id)

        def prepare(state: Document) -> tuple[Document, Document]:
            prior = next((
                order for order in state.get("orders", [])
                if order["account_id"] == account.account_id and order["request_id"] == key
            ), None)
            if prior:
                if prior["signature"] != signature:
                    raise HTTPException(409, "This checkout key was used with different details")
                return {}, prior
            if request.payment == "decline":
                raise HTTPException(402, "The simulated payment was declined. No order was placed.")
            items = []
            stock_changes = {}
            for line in request.items:
                product = self.product(line.product_id, state)
                if line.quantity > product.stock:
                    raise HTTPException(409, f"Only {product.stock} available for {product.name}")
                items.append({
                    **line.model_dump(), "name": product.name, "image": product.image, "variant": product.variant,
                    "unit_price_minor": product.price_minor,
                })
                stock_changes[f"sold.{product.product_id}"] = line.quantity
            order = dict(
                order_id=f"SO{secrets.token_hex(12)}", account_id=account.account_id,
                items=items, total_minor=sum(line["quantity"] * line["unit_price_minor"] for line in items),
                status="completed", fulfillment="unfulfilled", recipient=request.recipient, address=request.address,
                city=request.city, created_at=datetime.now(timezone.utc), revision=1, synced_revision=0,
                request_id=key, signature=signature,
            )
            return {"$inc": stock_changes, "$push": {"orders": order}}, order

        return self.mutate(prepare)

    def order(self, order_id: str, account_id: str | None = None, state: Document | None = None) -> Document:
        state = self.snapshot() if state is None else state
        row = next((
            order for order in state.get("orders", [])
            if order["order_id"] == order_id and (account_id is None or order["account_id"] == account_id)
        ), None)
        if row is None:
            raise HTTPException(404, "Order not found")
        return row

    def orders(self, account_id: str | None = None, *, state: Document | None = None) -> list[Document]:
        state = self.snapshot() if state is None else state
        return [
            row for row in reversed(state.get("orders", []))
            if account_id is None or row["account_id"] == account_id
        ]

    def manage_order(self, order_id: str, action: str) -> Document:
        def prepare(state: Document) -> tuple[Document, Document]:
            order = self.order(order_id, state=state)
            if order["status"] == "cancelled":
                if action == "cancel":
                    return {}, order
                raise HTTPException(409, "This order has been cancelled")
            index = next(i for i, row in enumerate(state["orders"]) if row["order_id"] == order_id)
            increments = {}
            if action == "cancel":
                if order["fulfillment"] != "unfulfilled":
                    raise HTTPException(409, "Only unfulfilled orders can be cancelled")
                updated = {**order, "status": "cancelled", "revision": order["revision"] + 1}
                increments = {f"sold.{line['product_id']}": -line["quantity"] for line in order["items"]}
            else:
                progression: dict[str, Fulfillment] = {"ship": "shipped", "deliver": "delivered"}
                expected = {"ship": "unfulfilled", "deliver": "shipped"}
                new_value = progression[action]
                if order["fulfillment"] == new_value:
                    return {}, order
                if order["fulfillment"] != expected[action]:
                    raise HTTPException(409, "This fulfillment transition is unavailable")
                updated = {**order, "fulfillment": new_value, "revision": order["revision"] + 1}
            return {"$set": {f"orders.{index}": updated}, "$inc": increments}, updated

        return self.mutate(prepare)

    def recommendation_settings(self) -> RecommendationSettings:
        return RecommendationSettings.model_validate(self.snapshot().get("recommendation", {}))

    def set_recommendation_settings(self, settings: RecommendationSettings) -> RecommendationSettings:
        return self.mutate(lambda _: ({"$set": {"recommendation": settings.model_dump(mode="json")}}, settings))

    def stats(self, period: DateRange | None = None) -> DemoStats:
        state = self.snapshot()
        orders = [row for row in self.orders(state=state) if not period or period.includes(row["created_at"])]
        products = [product for product in self.products(state).values() if product.active]
        low_stock = sorted((product for product in products if product.stock <= 5),
                           key=lambda product: (product.stock, product.product_id))
        completed = [order for order in orders if order["status"] == "completed"]
        monthly_revenue: Counter[str] = Counter()
        monthly_orders: Counter[str] = Counter()
        product_units: Counter[str] = Counter()
        product_revenue: Counter[str] = Counter()
        product_names: dict[str, str] = {}
        for row in completed:
            month = row["created_at"].strftime("%Y-%m")
            monthly_revenue[month] += row["total_minor"]
            monthly_orders[month] += 1
            for line in row["items"]:
                key = line["product_id"]
                product_units[key] += line["quantity"]
                product_revenue[key] += line["quantity"] * line["unit_price_minor"]
                product_names.setdefault(key, line["name"])
        return DemoStats(
            total_orders=len(orders), completed_orders=len(completed),
            revenue_minor=sum(order["total_minor"] for order in completed),
            registered_customers=self.db.accounts.count_documents({"role": "customer"}),
            active_customers=len({row["account_id"] for row in completed}),
            active_products=len(products),
            inventory_units=sum(product.stock for product in products),
            unavailable_products=sum(product.stock == 0 for product in products),
            low_stock_products=low_stock[:5],
            best_sellers=[
                {"product_id": key, "name": product_names[key], "quantity_sold": count,
                 "revenue": product_revenue[key] / 100}
                for key, count in sorted(product_units.items(), key=lambda pair: (-pair[1], pair[0]))[:5]
            ],
            pending_graph_sync=sum(row.get("synced_revision", 0) != row["revision"] for row in orders),
            recent_orders=[receipt(row) for row in orders[:6]],
            monthly_revenue=[
                {"month": month, "revenue": monthly_revenue[month] / 100, "orders_count": count}
                for month, count in sorted(monthly_orders.items())
            ],
        )
