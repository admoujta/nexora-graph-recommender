<div align="center">

<img src="frontend/public/nexora.svg" width="100" alt="NEXORA logo">

# N E X O R A

### Shop smarter. Discover more.

**SmartCommerce Graph Recommender**  
*Connected data · Explainable recommendations · Intelligent commerce*

[![MongoDB](https://img.shields.io/badge/MongoDB-8.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Neo4j](https://img.shields.io/badge/Neo4j-5.26-4581C3?style=for-the-badge&logo=neo4j&logoColor=white)](https://neo4j.com/)
[![Python](https://img.shields.io/badge/Python-3.13-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

![Languages](https://img.shields.io/badge/Language-FR%20%2F%20EN-154BE5?style=flat-square)
![Themes](https://img.shields.io/badge/Theme-Light%20%2F%20Dark-334155?style=flat-square)
![Tests](https://img.shields.io/badge/Reported%20tests-51%20passed-16805D?style=flat-square)

<img src="frontend/public/store/nexora.webp" width="100%" alt="NEXORA campaign artwork">

**A full-stack engineering project combining document databases, graph analytics and personalized product discovery.**

[Explore the application](#application-preview) · [Quick start](#quick-start) · [Architecture](#architecture) · [Recommendation engine](#recommendation-engine) · [Benchmarks](#database-performance) · [Soutenance 🇫🇷](#soutenance)

<sub>Big Data & NoSQL · EMSI · Academic engineering project</sub>

</div>

---

<a name="overview"></a>

## 01 · Project overview

**SmartCommerce Graph Recommender** is a Big Data and NoSQL project. The **NEXORA** storefront uses completed purchases to recommend products. **NEXORA Admin** lets you manage the demonstration shop, trace a recommendation through Neo4j and compare it with the results of a reproducible temporal evaluation.

[Déroulé de soutenance en français · 15 minutes](#soutenance) · [CRUD and data integrity](#crud) · [Isolated browser tests](#browser-tests)

<table>
  <tr>
    <td align="center" width="25%"><strong>4,855</strong><br><sub>MongoDB documents</sub></td>
    <td align="center" width="25%"><strong>4,855</strong><br><sub>Neo4j nodes</sub></td>
    <td align="center" width="25%"><strong>19,519</strong><br><sub>Graph relationships</sub></td>
    <td align="center" width="25%"><strong>3</strong><br><sub>Recommendation strategies</sub></td>
  </tr>
</table>

*Figures refer to the original synthetic academic dataset, not live demonstration transactions.*

### Product experience

| 🛒 Customer storefront | 📊 Administration workspace |
| :--- | :--- |
| 800 enriched products and 89 commercial brand profiles | Commerce, catalog, customer and brand management |
| Search autocomplete, filters and product details | Order fulfillment, stock alerts and sales analytics |
| Favorites, shopping bag, simulated checkout and order history | Interactive Neo4j graph and recommendation paths |
| Personalized discovery, related products and reviews | Algorithm comparison, database profiling and health checks |

Both experiences share a visual identity with French and English localization, persistent light/dark/system appearance, and responsive layouts. Prices are displayed in MAD. The original dataset remains separate from live demo transactions. Product imagery and commercial listings are representative, not verified retail offers.

> **Research question:** How can customer, purchase and preference relationships be used to recommend relevant products?

<a name="application-preview"></a>

## 02 · Application showcase

<p align="center">
  <a href="docs/assets/storefront.jpg"><img src="docs/assets/storefront.jpg" alt="NEXORA storefront homepage" width="100%"></a>
  <br><sub><strong>01 / Storefront</strong> — Premium product discovery, navigation and personalized shopping.</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center"><a href="docs/assets/product-fr.jpg"><img src="docs/assets/product-fr.jpg" alt="Product detail page in French" width="100%"></a><br><strong>02 / Product details</strong><br><sub>Bilingual catalog and specifications</sub></td>
    <td width="50%" align="center"><a href="docs/assets/overview.jpg"><img src="docs/assets/overview.jpg" alt="Administration dashboard" width="100%"></a><br><strong>03 / Administration</strong><br><sub>Business intelligence and operations</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="docs/assets/graph.jpg"><img src="docs/assets/graph.jpg" alt="Interactive Neo4j graph explorer" width="100%"></a><br><strong>04 / Graph explorer</strong><br><sub>Connected data and recommendation evidence</sub></td>
    <td width="50%" align="center"><a href="docs/assets/storefront-mobile.jpg"><img src="docs/assets/storefront-mobile.jpg" alt="Mobile storefront in French dark mode" width="240"></a><br><strong>05 / Mobile experience</strong><br><sub>Responsive layout and dark appearance</sub></td>
  </tr>
</table>

<sub>Actual application captures from the repository. Select any image to view it at full size.</sub>

<details>
<summary><strong>Artwork, image generation and asset provenance</strong></summary>

The NEXORA homepage uses [a responsive WebP](frontend/public/store/nexora.webp) generated with the built-in ImageGen tool. The vector [favicon](frontend/public/nexora.svg) and theme-aware [wordmark](frontend/src/components/nexora.tsx) are local assets. The 800 product-to-photo associations are unchanged.

**NEXORA campaign prompt**

```text
Ultra-wide 3:1 panoramic luxury tech retail campaign photograph. On the RIGHT half only, sculptural midnight blue over-ear headphones with rich padded ear cushions standing at an angle on a low ice-blue rectangular plinth, a sleek silver smartwatch with dark navy strap and minimal analog hands face on the lower left of the headphones, and a compact teal woven cylindrical wireless speaker on the right. Refined contemporary industrial design, tactile details, premium studio lighting, sunlit soft directional shadows, photoreal. Clean seamless pale powder blue background and floor. Keep all products completely in frame, grouped from 51% to 93% of the width, moderate breathing space above and below. Entire LEFT 47% empty pale blue negative space for future headline. No text, logos, borders, UI or people.
```

**Previous artwork**

The previous flagship storefront photograph was generated with the built-in ImageGen tool and exported as [desktop](frontend/public/store/flagship-hero.webp) and [mobile](frontend/public/store/flagship-hero-small.webp) WebP assets. Individual product listings use their original representative WebP imagery.



**ImageGen prompt**


```text
Wide 3:2 flagship editorial ecommerce photograph, photorealistic luxury technology still life. On the RIGHT HALF only: elegant forest-green wireless over-ear headphones perched on a pale limestone plinth, a small brushed aluminium and fine dark olive woven portable speaker beside it, a slim matte black smartwatch with dim blank display lying nearby. Use precise manufacturing details, cinematic grazing late-afternoon warm daylight from upper right, rich studio forest shadows, premium tactile materials, graphite and subdued warm ivory accents. The LEFT 48% of the image is spacious homogeneous very dark deep forest studio wall, naturally shadowed, for responsive white typographic overlay later. Strong architectural shadow shapes stay on right. Composition is balanced like an art directed design magazine, no apps, no people, no logos, no lettering or watermarks. Keep subjects away from the far right edge. Designed for crop to a 2.7:1 horizontal hero; place all objects in center vertical 65%.
```





**Original storefront hero asset and prompt**


[Original hero asset](frontend/public/store/hero.jpg)

Use case: product-mockup. Create one landscape 3:2 editorial still life for a boutique ecommerce homepage image. On a deep juniper green and teal backdrop (dark matte evergreen walls and floor), photograph a forest green over-ear wireless headphone pair with generous rounded ear cups, a small graphite smart watch with a subtle warm reflection, and a graphite compact portable speaker on simple moss-green and dark teal sculptural plinths. Crisp contemporary premium studio photography, directional softbox from upper left, subtle shadows and realistic texture, art directed composition with a prominent upright headphone silhouette center-right. Crop-safe objects mostly inside the middle 80 percent. Dark and sophisticated, bright enough to read at small sizes, gentle tonal variations, no text, no letters, no logos, no humans, no watermark. Full bleed studio photograph, no margin.



</details>

<a name="technology-stack"></a>

## 03 · Technology stack

**Data engineering**

<p>
  <img alt="MongoDB 8.0" src="https://img.shields.io/badge/MongoDB%208.0-47A248?style=flat-square&amp;logo=mongodb&amp;logoColor=white">
  <img alt="Neo4j 5.26" src="https://img.shields.io/badge/Neo4j%205.26-4581C3?style=flat-square&amp;logo=neo4j&amp;logoColor=white">
</p>

Document storage, graph modeling, indexing and synchronization.

**Backend**

<p>
  <img alt="Python 3.13" src="https://img.shields.io/badge/Python%203.13-3776AB?style=flat-square&amp;logo=python&amp;logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&amp;logo=fastapi&amp;logoColor=white">
  <img alt="Pydantic" src="https://img.shields.io/badge/Pydantic-E92063?style=flat-square&amp;logo=pydantic&amp;logoColor=white">
</p>

REST API, validation, session authentication and recommendation algorithms.

**Frontend**

<p>
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=flat-square&amp;logo=react&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&amp;logo=vite&amp;logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-0F172A?style=flat-square&amp;logo=tailwindcss&amp;logoColor=white">
  <img alt="shadcn/ui" src="https://img.shields.io/badge/shadcn%2Fui-18181B?style=flat-square&amp;logo=shadcnui&amp;logoColor=white">
  <img alt="i18next" src="https://img.shields.io/badge/i18next-26A69A?style=flat-square&amp;logo=i18next&amp;logoColor=white">
</p>

Bilingual storefront, administration and responsive components.

**Visualization**

<p>
  <img alt="Recharts" src="https://img.shields.io/badge/Recharts-334155?style=flat-square">
  <img alt="Cytoscape.js" src="https://img.shields.io/badge/Cytoscape.js-334155?style=flat-square">
  <img alt="Lucide" src="https://img.shields.io/badge/Lucide-F56565?style=flat-square&amp;logo=lucide&amp;logoColor=white">
</p>

Interactive analytics and graph exploration.

**Infrastructure & QA**

<p>
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&amp;logo=docker&amp;logoColor=white">
  <img alt="NGINX" src="https://img.shields.io/badge/NGINX-009639?style=flat-square&amp;logo=nginx&amp;logoColor=white">
  <img alt="pytest" src="https://img.shields.io/badge/pytest-0A9EDC?style=flat-square&amp;logo=pytest&amp;logoColor=white">
  <img alt="Playwright" src="https://img.shields.io/badge/Playwright-2E7D32?style=flat-square">
  <img alt="Git" src="https://img.shields.io/badge/Git-F05032?style=flat-square&amp;logo=git&amp;logoColor=white">
</p>

Container orchestration, same-origin routing and automated tests.

<a name="quick-start"></a>

## 04 · Quick start

Clone the repository first if it is not already on your machine.

```sh
git clone https://github.com/admoujta/smartcommerce-graph-recommender.git
cd smartcommerce-graph-recommender
```

You need Docker Engine or Docker Desktop with Compose v2. The database and application ports bind to the loopback interface.

### Existing installation

Start the application with the existing repository-root `.env`. Compose reuses the configured database volumes and their credentials.

```sh
docker compose up -d --build
docker compose ps
```

### Fresh installation

Copy the example only on a fresh checkout. Set unique passwords and update the password in `MONGO_URI` if you also plan to run Python tools on the host. The bootstrap loads the committed dataset through the existing importer and synchronizer, sets up the validators and indexes, and preserves the shipped business identifiers.

```sh
cp .env.example .env
# Edit .env before running the next command.
./scripts/bootstrap.sh
docker compose up -d --build
```

| Service | URL or address |
| --- | --- |
| Customer storefront | [localhost:5173](http://localhost:5173) |
| Administration dashboard | [localhost:5173/admin](http://localhost:5173/admin) |
| Swagger UI | [localhost:5173/docs](http://localhost:5173/docs) |
| Direct FastAPI service | [localhost:8000/docs](http://localhost:8000/docs) |
| MongoDB | `127.0.0.1:27018`, authentication database `admin` |
| Neo4j Browser | [localhost:7474](http://localhost:7474) |
| Neo4j Bolt | `bolt://127.0.0.1:7687` |

```sh
curl --fail http://localhost:5173/api/health
docker compose logs --tail=100 backend frontend
docker compose down
```

`docker compose down` retains the named database volumes. Credentials are applied when a database volume is first initialized. Keep the matching credentials when reusing a volume. Compose builds its MongoDB connection with the existing username and password variables. A host-side Python process reads `MONGO_URI`.

### Create demonstration accounts

Shoppers can self-register at [the storefront sign-in page](http://localhost:5173/sign-in). Provision an administrator from a terminal after Compose starts. The script prompts for a password of 10–128 characters. An optional shopper account linked to an academic profile can demonstrate personalization immediately.

```sh
docker compose exec backend python -m scripts.create_account \
  --email admin@smartcommerce.test --name "Demo Administrator"

docker compose exec backend python -m scripts.create_account \
  --email shopper@smartcommerce.test --name "Demo Shopper" \
  --role customer --academic-customer C0001
```

On the presentation machine, use the locally provisioned credentials if an ignored `.env.demo-access` file is available.

<a name="soutenance"></a>

### Soutenance de 15 minutes · Adam et Aymen Lamloum

Préparer deux profils de navigateur distincts afin de conserver les deux sessions. Dans le premier, connecter le client associé à `C0001`. Dans le second, ouvrir [NEXORA Admin](http://localhost:5173/admin) avec le compte administrateur. Vérifier [la santé des services](http://localhost:5173/api/health) et ouvrir les captures locales de secours dans [docs/assets](docs/assets/). Les données et les adresses de livraison sont fictives.

Avant de commencer, vider le panier et relever la stratégie publiée dans le moteur de recommandation. Les captures utilisent Jaccard sur une boutique neuve. Sur une installation existante, la stratégie choisie et les achats précédents peuvent changer la sélection. Pour vérifier la stabilité, comparer deux chargements successifs avant toute commande ou modification de stratégie.

| Temps | Intervenant | Manipulation et résultat attendu | Secours |
| --- | --- | --- | --- |
| 0–2 min | Adam | Présenter le besoin, le catalogue et les deux bases. Chercher `P0001`, tester les favoris et ouvrir la fiche. | [Accueil](docs/assets/storefront.jpg) · [Produit](docs/assets/product-fr.jpg) |
| 2–4 min | Adam | Ouvrir [Pour vous](http://localhost:5173/for-you), expliquer une suggestion, actualiser et comparer les premiers produits à données constantes. | [Sélection personnalisée](docs/assets/picks.jpg) |
| 4–6 min | Adam | Ajouter une unité de `P0001` et de `P0004` si disponibles. Saisir une adresse fictive, approuver la simulation et retrouver le reçu dans le compte. Relever son identifiant `SO…`. | [Paiement](docs/assets/checkout.jpg) · [Reçu](docs/assets/receipt.jpg) |
| 6–7 min 30 | Adam | Dans Commerce → Catégories, créer un rayon bilingue avec un nom unique, le rechercher, le renommer puis confirmer sa suppression. Montrer le contrôle de visibilité des produits. | [Catégorie](docs/assets/category.jpg) · [Inventaire](docs/assets/inventory.jpg) |
| 7 min 30–10 min | Aymen Lamloum | Exécuter la commande ci-dessous, comparer les lignes et les montants en centimes. Ouvrir la même commande dans Commerce → Commandes, montrer le graphe. Annuler avant expédition puis relancer la vérification. La révision augmente et le stock est rétabli. | [Projection](docs/assets/projection.jpg) · [Tableau de bord](docs/assets/overview.jpg) |
| 10–12 min | Aymen Lamloum | Dans le [moteur](http://localhost:5173/admin/recommendations?customer=C0001), comparer Jaccard, Cosine et Hybrid. Modifier α dans l’aperçu et suivre un chemin de recommandation. | [Classement](docs/assets/recommendations.jpg) · [Graphe](docs/assets/graph.jpg) |
| 12–14 min | Aymen Lamloum | Montrer les 185 clients évalués et la coupure temporelle. Comparer précision et couverture. Dans les performances, distinguer documents MongoDB examinés et DB Hits Neo4j. | [Évaluation](docs/assets/algorithms.jpg) · [MongoDB](docs/assets/mongo.jpg) · [Neo4j](docs/assets/neo4j.jpg) |
| 14–15 min | Aymen Lamloum | Conclure sur les limites du jeu synthétique et la séparation des commandes de démonstration. Vérifier les 1 500 commandes académiques. | [Analyse commerciale](docs/assets/analytics.jpg) |

```sh
docker compose exec backend python -m scripts.verify_order
```

Sans argument, la commande contrôle le dernier reçu. Ajouter l’identifiant complet après `scripts.verify_order` pour cibler un reçu précis. Le script compare le propriétaire, la révision, le statut, le traitement, le total et les lignes d’achat. Il retourne un code non nul en cas d’écart. Si la projection est en attente, vérifier les services, patienter cinq secondes ou utiliser la relance sur la commande. Les captures proviennent d’une boutique jetable et ses identifiants ne sont pas réutilisables.

### Demonstrate an order

1. Search for a product, use the arrow keys to pick a suggestion, and add an in-stock item. Open the bag to review quantities or continue to checkout.
2. At checkout, enter fictional delivery details and select **Approve simulated payment**. The receipt appears in the customer’s purchase history. **Decline simulated payment** exercises the payment error flow.
3. Open **For you** to see recommendations based on completed purchases. Expand **Why this recommendation?** to see the purchase relationship behind an item. Product pages also show co-purchases or same-category alternatives, and accept reviews after a completed purchase.
4. Sign in as an administrator and open **Commerce → Orders**. Select the order to inspect its Neo4j projection and mark it shipped or delivered. An unfulfilled order can be cancelled. Cancellation restores storefront stock and removes the order from recommendation history.
5. Use **Commerce** to manage products, shoppers, and orders, review product feedback, browse categories, and edit the bilingual brand profiles. The **Dashboard** shows demonstration sales, inventory and customer activity. **Analytics → Business Analytics** shows the academic dataset.
6. Open **Intelligence → Recommendation Engine** to publish Jaccard, cosine, or a weighted hybrid. **Intelligence → Algorithm Comparison** shows the temporal evaluation. **Analytics → Database Performance** shows measured timing, examined documents or keys, and Neo4j DB Hits in separate units.

In administration, press **Ctrl+K** or **⌘K** to open global search. Use the arrow keys to move through the results, **Enter** to open a record and **Escape** to return to the search button.

<a name="architecture"></a>

## 05 · System architecture

```mermaid
flowchart LR
    source["Shipped synthetic JSON"] --> ingest["Python import and validation"]
    ingest --> mongo[("MongoDB academic collections")]
    mongo --> sync["Original graph synchronization"]
    sync --> neo[("Neo4j academic graph")]
    buyer["Customer storefront"] --> nginx["NGINX"]
    admin["Administration dashboard"] --> nginx
    nginx --> api["FastAPI"]
    api --> mongo
    api --> neo
    api --> store[("MongoDB demo database")]
    store --> project["Order projection and retries"]
    project --> live[("Neo4j demo projection")]
    live --> api
    evaluation["Stored temporal evaluation"] --> api
    presentation["Catalog identities and bilingual specifications"] --> api
```

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide, i18next | Responsive French and English storefront and admin workspace |
| Visualizations | Recharts, Cytoscape.js | Revenue and status charts, bounded academic graph and live order graph |
| API | Python 3.13, FastAPI, Pydantic, PyMongo, Neo4j Python driver | Validation, session auth, role checks, commerce, recommendations, and experiments |
| Data | MongoDB 8.0 and Neo4j 5.26 Community | Academic data, demonstration commerce, and graph projections |
| Runtime | Docker Compose, Uvicorn, NGINX | Container orchestration and same-origin frontend/API routing |

### 🗄️ Why two databases?

MongoDB is the source of truth for operational documents: product attributes vary by category, and order lines are embedded to support order-level reads. Neo4j represents connected customer, product and purchase data, allowing graph traversals and collaborative similarity calculations. A relational model could represent the same entities using tables and joins, but the document and graph models are better aligned with these two distinct workloads in this project.

### 🔗 Data model

| MongoDB collection | Business key | Seeded records | Important fields |
| --- | --- | ---: | --- |
| `customers` | `customer_id` | 500 | Name, email, city, profile, category preferences |
| `products` | `product_id` | 800 | Category and brand IDs, price, stock, attributes |
| `orders` | `order_id` | 1,500 | Customer ID, embedded items, status, total, creation time |
| `reviews` | `review_id` | 2,000 | Customer and product IDs, rating, comment |
| `categories` | `category_id` | 15 | Name and description |
| `brands` | `brand_id` | 40 | Name and country |

MongoDB enforces JSON Schema validators and unique business-key indexes. Neo4j projects the same IDs into `Customer`, `Product`, `Order`, `Review`, `Category`, and `Brand` labels with uniqueness constraints.

| Directed relationship | Meaning | Seeded edges |
| --- | --- | ---: |
| `Customer → PLACED → Order` | Order ownership | 1,500 |
| `Order → CONTAINS → Product` | Line item with quantity and historical price | 6,709 |
| `Customer → PURCHASED → Product` | Aggregate quantity from completed orders | 5,710 |
| `Customer → WRITES → Review` | Review authorship | 2,000 |
| `Review → ABOUT → Product` | Reviewed product | 2,000 |
| `Product → BELONGS_TO → Category` | Catalog classification | 800 |
| `Product → MADE_BY → Brand` | Manufacturer | 800 |

### 🏷️ Catalog presentation

The application overlays 800 commercial display records on the original business IDs. The original academic product and brand IDs, prices, stock, purchase relationships, orders, and source files remain available to the evaluation and benchmark scripts. Storefront sales and administrator overrides remain in the demo database. Customers can search by commercial name, ID, brand, or description. Autocomplete offers matching products and categories. The brand directory includes 89 commercial profiles and can be filtered by category. Published ratings are aggregated from the academic and storefront review collections. The minimum-rating filter applies this aggregate before pagination.

The overlay contains bilingual descriptions, variants, image alternatives, and specifications. The declared retail pack counts are demonstration listing variants. The featured shelf is curated. Best sellers are ranked by units in completed orders. New arrivals prioritize storefront listings by publication time and use a deterministic ID order for the imported catalog.

To regenerate and verify the metadata from the repository root:

```sh
.venv/bin/python -m scripts.build_presentation
.venv/bin/python -m scripts.validate_catalog_assets
```

The asset check verifies all 800 existing IDs, category and brand consistency, path safety, image dimensions, WebP format, and duplicate paths and hashes. The image files ship with the application, so shopping does not depend on third-party image URLs. Product pages provide an enlarged view of each image.

### 🖼️ Assets and brand identifiers

The catalog uses 800 independently assigned, optimized 320 × 320 WebP crop exports from 15 studio contact sheets produced with built-in ImageGen. The photographs are illustrated representations of the relevant product type. They are labeled in the product gallery and footer. Product titles identify commercial models for demonstration, and photo details and specifications are unsuitable for retail purchasing decisions.

Two rows of smartphone photos have uneven original crops. The interface frames the first as close-ups and centers the second on the lower device. All files and assignments are preserved.

The contact-sheet prompt requested nine columns and six rows of isolated products, with an ivory backdrop, natural studio lighting, no legible text, and no logos. The 15 subjects were laptops, smartphones, game controllers, headphones, portable speakers, outdoor jackets, sneakers, sports backpacks, books, lamps, coffee makers, skincare packaging, computer mice, notebooks, and smartwatches.

The brand directory uses 31 locally vendored Simple Icons symbols where available. Other brands are shown using their name in a neutral typographic treatment. SmartCommerce is an independent academic demonstration. Third-party marks identify their respective owners. [Simple Icons disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md) · [Simple Icons license](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md)

### 🔄 Demonstration data and synchronization

The MongoDB demo database defaults to `smartcommerce_demo`. It stores shopper and administrator accounts, hashed sessions, storefront reviews, catalog overrides, inventory changes, and orders. Checkout calculates prices from the server-side catalog and atomically saves the receipt with its inventory deductions. A per-account idempotency key lets clients retry an unchanged checkout without duplicating the order.

Approved orders are stored as completed purchases for the simulation. Fulfillment is tracked separately. A persisted revision tracks each order’s Neo4j projection. FastAPI attempts the graph write after saving the order and retries outstanding updates every five seconds while the backend is running. Relationships between `SCShopper`, `SCOrder`, and `SCItem` are scoped to the demo database name. Storefront recommendations combine these completed purchases with the academic interaction graph. Administrative academic analytics, graph counts, experiment files, and benchmark workloads use the original collections and labels.

<a name="crud"></a>

### Store operations and integrity

| Entity | Create and read | Update | Removal policy |
| --- | --- | --- | --- |
| Products | Admin catalog and public storefront | Name, descriptions, inventory, price and visibility. The original images keep their category and brand. | Unpublish with confirmation. Republish from the archived filter. Receipts keep the purchased name and unit price. |
| Categories | Bilingual admin form and storefront filters | English and French names in a demo overlay | Only unreferenced custom categories can be deleted. |
| Brands | Admin profiles, visible in the shop when carrying published products | Bilingual descriptions | Only unreferenced custom brands can be deleted. |
| Customers | Registration or admin creation, profile and account list | Name and access | Deactivation revokes sessions and preserves purchases. An administrator can reactivate the account. |
| Orders | Simulated checkout, receipt, history and admin list | Ship, deliver or retry projection | Cancellation before shipping restores stock. The receipt and graph keep the cancelled status. |
| Reviews | A completed purchase unlocks one storefront review per account and product. | The author can resubmit a rating and comment. | Admin moderation deletes only demonstration reviews after confirmation. |

The storefront stores favorites locally per browser and account, with a separate guest list. A saved item can be removed even if it has been archived. The cart also uses browser storage. Clear it between presentations on shared devices.

The demo graph models orders. It stores shopper and product identifiers, order status, fulfillment, quantities and price snapshots. Profile details, reviews, category labels and commercial descriptions stay in MongoDB. Editing those fields leaves historical edges intact. Only completed purchases contribute to recommendations. The six academic collections and the academic graph are read-only through the web application.

<a name="recommendation-engine"></a>

## 06 · Recommendation intelligence

- **Jaccard collaborative filtering** compares the target customer’s purchase set with other customers using intersection divided by union. It sums the similarities of up to 20 neighbors who bought each candidate. The storefront and academic preview default to Jaccard because it led precision, recall, F1, and execution time in the shipped experiment.
- **Cosine collaborative filtering** compares binary buyer sets for product pairs and sums candidate similarities across the target customer’s previously purchased products. It achieved the widest catalog coverage in the experiment.
- **Hybrid** divides each strategy’s scores by its own maximum, then combines them as `α × Jaccard + (1 − α) × Cosine`, with α ranging from 0 to 1. Running both strategies adds computation and allows the user to shift the weight between their signals.

**Similarity formulas** (binary interactions):

| Strategy | Formula |
| :--- | :--- |
| User-based Jaccard | `intersection(A, B) / union(A, B)` |
| Item-based cosine | `common_buyers / sqrt(buyers_A × buyers_B)` |
| Hybrid | `α × normalized_user_score + (1 − α) × normalized_item_score` |

The algorithms exclude unavailable and already-purchased products. Shoppers without enough history see popular in-stock items. Scores are ranking values with algorithm-specific scales and no purchase-probability interpretation. The explorer shows paths through a shared product and another buyer. Jaccard paths are restricted to the neighbors used by the algorithm.

### Recommendation behavior

Personalized ranking is based on purchase relationships and the selected algorithm. The algorithms break score ties by product ID, so reloading with identical inputs preserves the ranking. Recommendations may change when the relevant purchase graph, product availability or strategy changes.

### 📊 Temporal evaluation

The evaluator splits each customer–product pair by its first completed purchase against the cutoff of 1 September 2026 at 00:00 UTC. The holdout keeps in-stock products unseen in training. The report contains 4,733 training and 971 held-out interactions across the data split. Metrics are evaluated for the 185 customers with both a training history and an eligible held-out purchase, at K = 10 and hybrid α = 0.5.

Precision, recall, and F1 are averaged across eligible customers. Hit rate is the share with at least one hit. Coverage is the share of the in-stock catalog recommended at least once. Execution time is mean Python ranking time per eligible customer and excludes API and database I/O.

| Metric | Jaccard | Cosine | Hybrid |
| --- | ---: | ---: | ---: |
| Precision@10 | **8.16%** | 7.19% | 7.78% |
| Recall@10 | **17.55%** | 15.22% | 16.44% |
| F1-score@10 | **10.63%** | 9.38% | 10.12% |
| Hit Rate@10 | **55.68%** | 52.97% | 53.51% |
| Catalog coverage | 21.58% | **31.99%** | 23.34% |
| Mean execution time | **0.5025 ms** | 3.8374 ms | 5.1851 ms |

The rounded figures come from the [original evaluation artifact](datasets/processed/evaluation_results.json). The synthetic experiment does not establish real-world commercial effectiveness.

<a name="database-performance"></a>

## 07 · Database performance

The table shows one observed run on MongoDB 8.0.40 and Neo4j 5.26.35. The UI measures the currently connected databases on request. MongoDB uses `explain("executionStats")` and reports documents read, index keys examined, and server-reported milliseconds. Neo4j sums DB Hits across its `PROFILE` operators and displays driver-reported server result availability plus consumption time. The counts are different measurement units. Single-run times vary with cache, workload, and timer resolution. A reported 0 ms is possible at millisecond resolution.

| Database and workload | Rows | Scan → forced index | Scan time → forced index |
| --- | ---: | --- | ---: |
| MongoDB · Category and price | 14 | 800 → 14 documents examined | 2 → 0 ms |
| MongoDB · Customer order history | 3 | 1,500 → 3 documents examined | 0 → 0 ms |
| MongoDB · Out of stock | 3 | 800 → 3 documents examined | 0 → 0 ms |
| Neo4j · Category and price | 14 | 1,683 → 43 DB Hits | 10 → 0 ms |
| Neo4j · Out of stock | 3 | 1,607 → 10 DB Hits | 2 → 0 ms |
| Neo4j · Completed orders in September | 127 | 4,626 → 384 DB Hits | 5 → 1 ms |

The MongoDB plan variants returned matching row counts and used `COLLSCAN` and `IXSCAN`. All nine Neo4j profiles returned matching rows within each workload. The baseline used `NodeByLabelScan`, and both indexed variants used `NodeIndexSeek`. The source workloads are in the [MongoDB benchmark](database/mongodb/benchmark.js) and [Neo4j benchmark](database/neo4j/benchmark.cypher).

<a name="academic-scope"></a>

## 08 · Academic scope & reproducibility

| Deliverable | Implementation |
| :--- | :--- |
| Document model, validators and integrity indexes | [MongoDB scripts](database/mongodb/) |
| Graph model, constraints and indexes | [Neo4j scripts](database/neo4j/) |
| Synthetic source dataset | [JSON records](datasets/raw/) |
| Replayable import and graph synchronization | [Import](scripts/import_mongodb.py) · [Synchronization](scripts/sync_neo4j.py) |
| Eight MongoDB queries and four aggregation pipelines | [MongoDB queries](database/mongodb/queries.js) |
| Ten Cypher queries including variable-length traversal | [Cypher queries](database/neo4j/queries.cypher) |
| Python recommendation strategies | [Algorithms](backend/algorithms/) |
| Temporal evaluation | [Evaluator](scripts/evaluate_recommendations.py) · [Results](datasets/processed/evaluation_results.json) |
| Before/after index profiling | [MongoDB](database/mongodb/benchmark.js) · [Neo4j](database/neo4j/benchmark.cypher) |
| Interactive application and REST API | [Frontend](frontend/) · [Backend](backend/) |

The academic graph uses stable business identifiers and a replayable `MERGE`-based projection. Replaying the same snapshot does not create duplicates. The original experiment is intentionally kept separate from demonstration purchases and catalog presentation overrides.

<a name="api-reference"></a>

## 09 · API reference

All API paths below are relative to `/api`. The admin and academic analytics endpoints accept optional `start` and `end` dates in YYYY-MM-DD format. Sales and order figures cover that UTC range, and catalog and customer totals are current snapshots. Browse routes are public. A session cookie grants account access and the server checks the role and record ownership. Write requests require JSON where applicable and the `X-SmartCommerce-Action: 1` header. The API also verifies the browser origin. Use Swagger UI to inspect schemas and errors. [Swagger UI](http://localhost:5173/docs)

| Endpoints | Access and purpose |
| --- | --- |
| `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me` | Create a shopper account, establish or revoke a session, read the current account |
| `/shop/products`, `/shop/products/{id}`, `/shop/categories`, `/shop/brands` | Public catalog, inventory, specifications and reviews |
| `/shop/featured`, `/shop/products/{id}/similar`, `/shop/collections` | Public discovery, featured products, best sellers and new arrivals |
| `/shop/brands/{slug}`, `/shop/presentation` | Commercial brand profile and academic-to-presentation label index |
| `/shop/checkout`, `/shop/orders`, `/shop/orders/{id}`, `/shop/account` | Shopper checkout, own order history, and profile |
| `/shop/recommendations`, `/shop/products/{id}/review` | Shopper personalization and verified-purchase reviews |
| `/admin/products`, `/admin/products/{id}`, `/admin/customers`, `/admin/customers/{id}` | Admin product creation and editing, publishing, inventory, and account management |
| `/admin/summary`, `/admin/orders`, `/admin/orders/{id}/actions/{action}`, `/admin/orders/{id}/graph` | Admin demo analytics, fulfillment, synchronization and live graph |
| `/admin/categories`, `/admin/categories/{id}` | POST, PUT and guarded DELETE. Read the merged list via `/shop/categories`. |
| `/admin/brands`, `/admin/brands/{slug}` | List, create, read, edit descriptions and delete unused custom profiles |
| `/admin/reviews`, `/admin/reviews/{id}` | Search, sort, filter by rating and remove a demo review |
| `/admin/recommendation-settings` | Admin-published storefront algorithm and hybrid weight |
| `/analytics/overview`, `/products`, `/customers`, `/orders`, `/reviews`, `/search` | Admin access to the academic dataset |
| `/recommendations/{customer_id}`, `/graph/stats`, `/graph/neighborhood/{kind}/{id}`, `/graph/recommendation-paths/{customer_id}/{product_id}` | Admin academic graph and recommendation evidence |
| `/evaluation`, `/benchmarks/mongodb`, `/benchmarks/neo4j` | Admin access to the committed evaluation and live benchmark workloads |
| `/health`, `/health/mongodb`, `/health/neo4j` | Connection probes |

```sh
curl 'http://localhost:5173/api/shop/products?category_id=CAT001&sort=price&direction=asc&page_size=5'
curl 'http://localhost:5173/api/shop/products/P0001/similar'
```

<a name="repository-structure"></a>

## 10 · Repository structure

```text
smartcommerce-graph-recommender/
├── backend/                 # FastAPI, recommendation engines and business logic
├── frontend/                # React storefront and administration
├── database/
│   ├── mongodb/             # Validators, indexes, queries and profiling
│   └── neo4j/               # Constraints, graph queries and profiling
├── datasets/
│   ├── raw/                 # Original synthetic JSON dataset
│   └── processed/           # Evaluation results
├── scripts/                 # Bootstrap, ingestion, synchronization and evaluation
├── tests/                   # Backend test suite
├── docs/                    # Documentation and application captures
├── docker-compose.yml       # Local service orchestration
└── README.md
```

<a name="development-and-tests"></a>

## 11 · Development & quality assurance

For local development, use Python 3.13 and Node.js 26. With both databases running, use two terminals for hot reload. Stop the Compose application services first if they hold ports 8000 and 5173.

```sh
docker compose stop backend frontend
docker compose up -d mongodb neo4j
python3.13 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m uvicorn backend.main:app --reload
```

```sh
cd frontend
npm ci
npm run dev
```

Run the backend tests from the repository root. Integration tests use the initialized academic dataset and separate, temporary demonstrator records.

```sh
.venv/bin/python -m pytest -q
SMARTCOMMERCE_INTEGRATION=1 .venv/bin/python -m pytest -q
```

<a name="browser-tests"></a>

Run the following from the repository root with initialized databases and the Python environment above. The isolated launcher uses the production frontend build, local ports 15173 and 18080, disposable credentials, a temporary MongoDB database and a matching Neo4j namespace. It removes its own test data at exit.

```sh
(cd frontend && npm ci && npm test && npm run lint && npm run build && npx playwright install chromium)
.venv/bin/python -m scripts.test_browser --workers=3
NEXORA_CAPTURES=1 .venv/bin/python -m scripts.test_browser captures.spec
```

Set `PLAYWRIGHT_CHANNEL=chrome` to use locally installed Chrome. The capture run replaces the walkthrough images with screenshots from a fresh test shop. The browser tests cover keyboard navigation, language and theme persistence, compact layouts, checkout, CRUD protections, ranking, graph evidence and live benchmarks. Automated axe checks sample WCAG A/AA rules and cannot certify full accessibility. The integration suite compares the stored evaluation metrics with a fresh temporal run, excluding hardware-dependent timing.

For a separate disposable deployment, `cd frontend && npm run test:e2e` targets `PLAYWRIGHT_BASE_URL` or port 5173. This mode changes orders, inventory and settings. Admin tests use `PLAYWRIGHT_ADMIN_EMAIL` and `PLAYWRIGHT_ADMIN_PASSWORD` or the ignored local `.env.demo-access` file. Keep credentials and browser traces out of version control.

<a name="known-limitations"></a>

## 12 · Known limitations

- The synthetic buying patterns and single temporal split limit how far the measured results can generalize.
- Recommendation ranking reads the purchase graph into memory for each request and is sized for demonstrations. Shoppers without purchase history receive popular products.
- The demonstration ledger uses single-document atomic updates with standalone MongoDB. MongoDB’s document size limit bounds the volume of live orders and overrides. [MongoDB atomicity documentation](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- Demo graph updates may briefly be pending while the synchronizer retries. The academic graph continues to use the original explicit synchronization workflow.
- Favorites are device-local. New listings use an image placeholder. The representative catalog photos cannot confirm exact model specifications.
- The default deployment binds to loopback and simulates payments and fulfillment. HTTPS deployments should enable secure session cookies and use deployment-specific database accounts.

<a name="author"></a>

## 13 · Author

<div align="center">

<h3>Moujtahid Adam</h3>

<p>Computer Science &amp; Networks Engineering<br>École Marocaine des Sciences de l’Ingénieur (EMSI)</p>

<a href="https://github.com/admoujta"><img alt="GitHub · admoujta" src="https://img.shields.io/badge/GitHub%20%C2%B7%20admoujta-181717?style=for-the-badge&amp;logo=github&amp;logoColor=white"></a>

<p><sub>Personal engineering portfolio · Academic Big Data project</sub></p>

</div>

---

<div align="center">

<img src="frontend/public/nexora.svg" width="40" alt="NEXORA"><br>
<strong>NEXORA · SmartCommerce</strong><br>
<sub>From connected data to intelligent shopping.</sub>

</div>

