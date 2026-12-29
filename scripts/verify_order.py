"""Compare a demo receipt with its Neo4j projection, without printing customer information."""

import argparse
import json

from backend.config.settings import Settings
from backend.repositories.connections import Connections, connect
from backend.shop.ledger import STATE


def verify(db: Connections, order_id: str | None = None) -> bool:
    collection = db.shop_documents.ledger
    query = {"_id": STATE}
    projection = {"orders": {"$slice": -1}}
    if order_id:
        query["orders.order_id"] = order_id
        projection = {"orders.$": 1}
    document = collection.find_one(query, projection)
    if not document or not document.get("orders"):
        print("Commande introuvable dans la boutique de démonstration.")
        return False
    order = document["orders"][0]
    keys = ("order_id", "revision", "status", "fulfillment", "total_minor")
    receipt = {key: order[key] for key in keys}
    receipt["items"] = sorted((line["product_id"], line["quantity"], line["unit_price_minor"])
                              for line in order["items"])
    print("MongoDB", json.dumps(receipt))
    with db.graph_session() as session:
        rows = session.run("""
            MATCH (s:SCShopper {namespace: $ns, account_id: $account})-[:SC_PLACED]->
                  (o:SCOrder {namespace: $ns, order_id: $id})-[r:SC_CONTAINS]->(p:SCItem {namespace: $ns})
            RETURN o.order_id AS order_id, o.revision AS revision, o.status AS status,
                   o.fulfillment AS fulfillment, o.total_minor AS total_minor,
                   collect([p.product_id, r.quantity, r.unit_price_minor]) AS items
        """, ns=db.shop_documents.name, id=order["order_id"], account=order["account_id"]).data()
    snapshot = rows[0] if len(rows) == 1 else {}
    snapshot["items"] = sorted(tuple(item) for item in snapshot.get("items", []))
    print("Neo4j  ", json.dumps(snapshot))
    matched = (snapshot == receipt and order.get("synced_revision") == order["revision"]
               and sum(qty * price for _, qty, price in receipt["items"]) == order["total_minor"])
    print("Projections concordantes." if matched else "Projection en attente ou incohérente.")
    return matched


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("order_id", nargs="?", help="SO… (default: most recent order)")
    with connect(Settings.from_env()) as databases:
        raise SystemExit(0 if verify(databases, parser.parse_args().order_id) else 1)
