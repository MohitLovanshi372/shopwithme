/** Curated ShopWithMe product catalog with real brands, specifications, and product photography. */
'use strict';
const products = [
  {
    "name": "Fire-Boltt Ninja Call Pro Smart Watch",
    "brand": "Fire-Boltt",
    "category": "watch",
    "price": 1999,
    "mrp": 2499,
    "stock": 25,
    "image": "Screenshot_2025_1128_194841.png",
    "description": "1.83-inch HD display smartwatch with Bluetooth calling, SpO2 monitoring, 100+ sports modes, and IP67 water resistance."
  },
  {
    "name": "boAt Airdopes 141 ANC Wireless Earbuds",
    "brand": "boAt",
    "category": "accessories",
    "price": 1499,
    "mrp": 1999,
    "stock": 30,
    "image": "Screenshot_2025_1128_195235.png",
    "description": "True wireless earbuds with 32dB Active Noise Cancellation, 42 hours total playback, BEAST low-latency mode, and ASAP Charge."
  },
  {
    "name": "Puma Essentials Logo Crew Neck T-Shirt",
    "brand": "Puma",
    "category": "fashion",
    "price": 699,
    "mrp": 999,
    "stock": 40,
    "image": "19784636_1200_A.jpg",
    "description": "100% breathable combed cotton regular-fit athletic crew neck t-shirt with signature chest logo print."
  },
  {
    "name": "HP K1500 Wired Membrane Keyboard",
    "brand": "HP",
    "category": "electronics",
    "price": 499,
    "mrp": 799,
    "stock": 20,
    "image": "download.jpeg",
    "description": "Full-size spill-resistant USB desktop keyboard with low-profile quiet keys, integrated number pad, and adjustable tilt legs."
  },
  {
    "name": "Spigen Liquid Air Armor Mobile Cover",
    "brand": "Spigen",
    "category": "accessories",
    "price": 299,
    "mrp": 499,
    "stock": 60,
    "image": "Screenshot_2025_1128_200458.png",
    "description": "Shock-absorbent matte TPU smartphone case with Air Cushion technology, raised camera bezel, and anti-slip geometric grip."
  },
  {
    "name": "ASUS Gaming V16 14th Gen Core i5 Laptop",
    "brand": "ASUS",
    "category": "electronics",
    "price": 77999,
    "mrp": 86499,
    "stock": 6,
    "image": "Screenshot_2025_1128_201134.png",
    "description": "16-inch FHD+ 144Hz gaming laptop powered by Intel Core i5 14th Gen, NVIDIA RTX 4050 6GB GPU, 16GB DDR5 RAM, and 512GB NVMe SSD."
  },
  {
    "name": "Titan Karishma Analog Stainless Watch",
    "brand": "Titan",
    "category": "watch",
    "price": 1899,
    "mrp": 2495,
    "stock": 19,
    "image": "chronograph-watch.jpg",
    "description": "Classic champagne-dial quartz wristwatch with mineral crystal glass, brushed steel strap, and 30m water resistance."
  },
  {
    "name": "Casio G-Shock GA-2100 Digital Sports Watch",
    "brand": "Casio",
    "category": "watch",
    "price": 1299,
    "mrp": 1799,
    "stock": 15,
    "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    "description": "Shock-resistant octagonal sports watch with LED world time display, 1/100-second stopwatch, and carbon core guard structure."
  },
  {
    "name": "Fossil Minimalist Milanese Mesh Watch",
    "brand": "Fossil",
    "category": "watch",
    "price": 1599,
    "mrp": 2299,
    "stock": 14,
    "image": "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
    "description": "Ultra-slim 40mm sunray dial timepiece paired with an interchangeable stainless steel Milanese mesh bracelet."
  },
  {
    "name": "Zoop by Titan Splash Kids Color Watch",
    "brand": "Titan Zoop",
    "category": "watch",
    "price": 599,
    "mrp": 899,
    "stock": 21,
    "image": "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80",
    "description": "Lightweight polyurethane strap watch for kids featuring easy-read numerals, luminous hands, and splash resistance."
  },
  {
    "name": "Anker PowerLine III 100W USB-C Cable",
    "brand": "Anker",
    "category": "accessories",
    "price": 249,
    "mrp": 399,
    "stock": 55,
    "image": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80",
    "description": "25,000-bend lifespan USB-C to USB-C fast charging and 480Mbps data sync cable for phones, tablets, and laptops."
  },
  {
    "name": "DailyObjects Quilted Laptop Sleeve 15 inch",
    "brand": "DailyObjects",
    "category": "accessories",
    "price": 749,
    "mrp": 1199,
    "stock": 23,
    "image": "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80",
    "description": "Water-repellent padded 15-inch laptop sleeve with microfiber fleece lining and a front zippered accessory pocket."
  },
  {
    "name": "Logitech M240 Silent Bluetooth Mouse",
    "brand": "Logitech",
    "category": "accessories",
    "price": 649,
    "mrp": 999,
    "stock": 40,
    "image": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
    "description": "Compact wireless mouse with SilentTouch technology that reduces click noise by 90% and 18-month battery life."
  },
  {
    "name": "Portronics Modesk Aluminum Phone Stand",
    "brand": "Portronics",
    "category": "accessories",
    "price": 349,
    "mrp": 599,
    "stock": 35,
    "image": "https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=800&q=80",
    "description": "Foldable anodized aluminum desktop holder with 270-degree viewing angle adjustment and anti-skid silicone pads."
  },
  {
    "name": "Mi Power Bank 3i 10000mAh 18W Fast Charge",
    "brand": "Xiaomi",
    "category": "accessories",
    "price": 1499,
    "mrp": 2199,
    "stock": 16,
    "image": "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80",
    "description": "Dual-port 18W fast charging lithium polymer power bank with 12-layer circuit protection and aluminum alloy casing."
  },
  {
    "name": "Levi's Sunset Pocket Oxford Cotton Shirt",
    "brand": "Levi's",
    "category": "fashion",
    "price": 1099,
    "mrp": 1599,
    "stock": 21,
    "image": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
    "description": "Breathable 100% pure cotton button-down casual shirt with a tailored collar and signature chest pocket."
  },
  {
    "name": "H&M Relaxed Fit Heavyweight Graphic Hoodie",
    "brand": "H&M",
    "category": "fashion",
    "price": 1799,
    "mrp": 2499,
    "stock": 18,
    "image": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
    "description": "Soft brushed-inside fleece hoodie featuring dropped shoulders, kangaroo pocket, and ribbed cuffs."
  },
  {
    "name": "Levi's 511 Slim Tapered Stretch Denim Jeans",
    "brand": "Levi's",
    "category": "fashion",
    "price": 1499,
    "mrp": 2199,
    "stock": 24,
    "image": "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80",
    "description": "Modern slim-fit indigo denim jeans woven with comfort stretch fibers for unrestricted everyday movement."
  },
  {
    "name": "Fabindia Handloom Cotton Straight Summer Kurta",
    "brand": "Fabindia",
    "category": "fashion",
    "price": 999,
    "mrp": 1499,
    "stock": 22,
    "image": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    "description": "Artisanal breathable handloom cotton kurta with Mandarin collar, side slits, and natural wooden buttons."
  },
  {
    "name": "U.S. Polo Assn. Pique Cotton Polo Shirt",
    "brand": "U.S. Polo Assn.",
    "category": "fashion",
    "price": 899,
    "mrp": 1399,
    "stock": 30,
    "image": "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80",
    "description": "Honeycomb pique cotton polo shirt with ribbed collar, two-button placket, and embroidered rider insignia."
  },
  {
    "name": "Wildcraft Evo 28L Everyday Laptop Backpack",
    "brand": "Wildcraft",
    "category": "fashion",
    "price": 1299,
    "mrp": 1999,
    "stock": 19,
    "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    "description": "Ergonomic 28-liter daypack with padded laptop compartment, ventilated air-mesh back panel, and bottle pockets."
  },
  {
    "name": "JBL Flip 6 Waterproof Bluetooth Speaker",
    "brand": "JBL",
    "category": "electronics",
    "price": 1899,
    "mrp": 2799,
    "stock": 18,
    "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
    "description": "Portable Bluetooth 5.1 speaker with racetrack-shaped woofer, dual bass radiators, IP67 rating, and 12-hour playtime."
  },
  {
    "name": "Logitech C270 HD 1080p Wide-Angle Webcam",
    "brand": "Logitech",
    "category": "electronics",
    "price": 1599,
    "mrp": 2399,
    "stock": 13,
    "image": "https://images.unsplash.com/photo-1587826080692-f439cd0b70da?auto=format&fit=crop&w=800&q=80",
    "description": "Plug-and-play USB webcam with automatic RightLight 2 exposure correction and built-in noise-reducing mic."
  },
  {
    "name": "Philips EyeCare Touch Dimmer LED Desk Lamp",
    "brand": "Philips",
    "category": "electronics",
    "price": 799,
    "mrp": 1299,
    "stock": 28,
    "image": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    "description": "Flicker-free rechargeable LED study lamp with 3 color temperature modes, touch dimming, and gooseneck arm."
  },
  {
    "name": "TP-Link UH400 Ultra-Slim 4-Port USB 3.0 Hub",
    "brand": "TP-Link",
    "category": "electronics",
    "price": 549,
    "mrp": 899,
    "stock": 33,
    "image": "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=80",
    "description": "5Gbps SuperSpeed USB 3.0 4-port expansion hub with foldable cord design and driver-free plug-and-play setup."
  },
  {
    "name": "Dell KM3322W Wireless Keyboard & Mouse Combo",
    "brand": "Dell",
    "category": "electronics",
    "price": 1999,
    "mrp": 2999,
    "stock": 14,
    "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
    "description": "2.4GHz wireless full-size chiclet keyboard and 1000 DPI optical mouse combo with 36-month battery endurance."
  },
  {
    "name": "Samsung Galaxy M15 5G Super AMOLED Smartphone",
    "brand": "Samsung",
    "category": "mobiles",
    "price": 11999,
    "mrp": 14999,
    "stock": 11,
    "image": "flagship-smartphone.jpg",
    "description": "6.5-inch 90Hz Super AMOLED display, 50MP triple camera, 6000mAh two-day battery, and MediaTek Dimensity 6100+ 5G processor."
  },
  {
    "name": "OnePlus Nord CE4 Lite 5G 256GB Smartphone",
    "brand": "OnePlus",
    "category": "mobiles",
    "price": 21999,
    "mrp": 26999,
    "stock": 8,
    "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    "description": "120Hz 2100-nit Aqua Touch AMOLED screen, Sony LYT-600 50MP OIS camera, and 80W SUPERVOOC fast charging."
  },
  {
    "name": "Motorola Moto G04s 50MP AI Smartphone",
    "brand": "Motorola",
    "category": "mobiles",
    "price": 6999,
    "mrp": 8999,
    "stock": 17,
    "image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
    "description": "Sleek matte acrylic body with Gorilla Glass 3, Dolby Atmos stereo audio, 90Hz display, and 5000mAh battery."
  },
  {
    "name": "Nothing Phone (2a) 128GB Glyph 5G Smartphone",
    "brand": "Nothing",
    "category": "mobiles",
    "price": 15999,
    "mrp": 19999,
    "stock": 14,
    "image": "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=80",
    "description": "Iconic transparent back with Glyph Interface LED notifications, dual 50MP cameras, and Dimensity 7200 Pro 5G chip."
  },
  {
    "name": "Redmi Note 13 Pro 5G 200MP OIS Smartphone",
    "brand": "Xiaomi",
    "category": "mobiles",
    "price": 24999,
    "mrp": 29999,
    "stock": 10,
    "image": "https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=800&q=80",
    "description": "1.5K 120Hz AMOLED curved display protected by Gorilla Glass Victus, 200MP flagship camera, and 67W turbo charge."
  },
  {
    "name": "Realme Narzo 70x 5G 5000mAh Max Smartphone",
    "brand": "Realme",
    "category": "mobiles",
    "price": 12999,
    "mrp": 16999,
    "stock": 0,
    "image": "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80",
    "description": "45W SUPERVOOC charge, 120Hz ultra-smooth display, vapor chamber cooling, and IP54 dust and water resistance."
  },
  {
    "name": "Vivo T3 5G Sony IMX882 Camera Smartphone",
    "brand": "Vivo",
    "category": "mobiles",
    "price": 18999,
    "mrp": 23999,
    "stock": 9,
    "image": "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
    "description": "Sony IMX882 OIS portrait camera, MediaTek Dimensity 7200 4nm processor, and dual stereo speakers."
  },
  {
    "name": "ASUS Vivobook 15 Intel Core i3 Student Laptop",
    "brand": "ASUS",
    "category": "laptops",
    "price": 34999,
    "mrp": 42999,
    "stock": 10,
    "image": "ultrabook-laptop.jpg",
    "description": "15.6-inch FHD anti-glare laptop with Intel Core i3-1215U, 8GB RAM, 512GB SSD, backlit keyboard, and 180-degree hinge."
  },
  {
    "name": "HP 15s Ryzen 5 5500U Slim Office Laptop",
    "brand": "HP",
    "category": "laptops",
    "price": 43999,
    "mrp": 52999,
    "stock": 8,
    "image": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80",
    "description": "Micro-edge 15.6-inch FHD display, AMD Ryzen 5 hexacore processor, 16GB DDR4 RAM, 512GB PCIe NVMe SSD, and Fast Charge."
  },
  {
    "name": "Lenovo IdeaPad Pro 5i 2.8K OLED Creator 15 Laptop",
    "brand": "Lenovo",
    "category": "laptops",
    "price": 65999,
    "mrp": 78999,
    "stock": 5,
    "image": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
    "description": "100% DCI-P3 120Hz OLED display, Intel Core Ultra 5 processor, 16GB LPDDR5X RAM, and military-grade aluminum chassis."
  },
  {
    "name": "Dell Inspiron 13 5330 Compact QHD+ Laptop",
    "brand": "Dell",
    "category": "laptops",
    "price": 49999,
    "mrp": 59999,
    "stock": 7,
    "image": "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80",
    "description": "13.3-inch 16:10 QHD+ ComfortView Plus notebook weighing just 1.24kg with dual Thunderbolt 4 ports and Wi-Fi 6E."
  },
  {
    "name": "Acer Nitro V 15 RTX 4050 Gaming Performance Laptop",
    "brand": "Acer",
    "category": "laptops",
    "price": 79999,
    "mrp": 94999,
    "stock": 4,
    "image": "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80",
    "description": "144Hz IPS gaming laptop with Intel Core i5-13420H, NVIDIA GeForce RTX 4050 6GB GDDR6, dual-fan cooling, and DDR5 memory."
  },
  {
    "name": "HP Pavilion x360 Touchscreen 2-in-1 Flex Laptop",
    "brand": "HP",
    "category": "laptops",
    "price": 62999,
    "mrp": 74999,
    "stock": 6,
    "image": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80",
    "description": "360-degree convertible touchscreen laptop with rechargeable MPP2.0 tilt pen, B&O dual speakers, and fingerprint reader."
  },
  {
    "name": "Nike Revolution 7 Everyday Running Shoes",
    "brand": "Nike",
    "category": "footwear",
    "price": 1799,
    "mrp": 2499,
    "stock": 26,
    "image": "running-sneakers.jpg",
    "description": "Plush foam midsole running shoes with breathable engineered mesh upper and generative traction outsole lugs."
  },
  {
    "name": "Adidas Advantage Base Classic White Sneakers",
    "brand": "Adidas",
    "category": "footwear",
    "price": 1699,
    "mrp": 2399,
    "stock": 31,
    "image": "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    "description": "Tennis-inspired clean white court sneakers with perforated 3-Stripes, Cloudfoam comfort sockliner, and rubber cupsole."
  },
  {
    "name": "Birkenstock Arizona EVA Comfort Walking Sandals",
    "brand": "Birkenstock",
    "category": "footwear",
    "price": 899,
    "mrp": 1399,
    "stock": 24,
    "image": "https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=800&q=80",
    "description": "Anatomically molded waterproof EVA two-strap sandals with adjustable buckles and arch-supporting footbed."
  },
  {
    "name": "Converse Chuck Taylor All Star Canvas Low-Top Shoes",
    "brand": "Converse",
    "category": "footwear",
    "price": 1299,
    "mrp": 1899,
    "stock": 27,
    "image": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80",
    "description": "Iconic cotton canvas low-top sneakers with OrthoLite cushioning, medial eyelets for airflow, and vulcanized rubber sole."
  },
  {
    "name": "Skechers Go Walk Joy Slip-On Everyday Shoes",
    "brand": "Skechers",
    "category": "footwear",
    "price": 1499,
    "mrp": 2099,
    "stock": 20,
    "image": "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80",
    "description": "Hands-free slip-on athletic walking shoes with 5GEN cushioned midsole and Air-Cooled Goga Mat breathable insole."
  },
  {
    "name": "Salomon Speedcross All-Terrain Trail Trainers",
    "brand": "Salomon",
    "category": "footwear",
    "price": 2299,
    "mrp": 3299,
    "stock": 12,
    "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    "description": "Mud-shedding Contagrip lugged trail running trainers with SensiFit foot cradle and Quicklace one-pull lacing."
  },
  {
    "name": "Fabindia Hand-Glazed Ceramic Coffee Mug Set",
    "brand": "Fabindia",
    "category": "home",
    "price": 699,
    "mrp": 999,
    "stock": 32,
    "image": "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80",
    "description": "Set of 4 microwave-safe artisanal stoneware coffee mugs (320ml each) finished in speckled ocean glaze."
  },
  {
    "name": "Spaces 300TC Pure Cotton Queen Bed Sheet Set",
    "brand": "Spaces",
    "category": "home",
    "price": 1699,
    "mrp": 2399,
    "stock": 23,
    "image": "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
    "description": "300-thread-count sateen-weave 100% combed cotton queen bedsheet (225x250cm) with two matching pillow covers."
  },
  {
    "name": "Chumbak Tufted Woven Decorative Cushion Set",
    "brand": "Chumbak",
    "category": "home",
    "price": 899,
    "mrp": 1299,
    "stock": 22,
    "image": "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80",
    "description": "Pair of 16x16-inch Boho cotton-slub throw cushions with concealed zippers and plush microfiber fillers."
  },
  {
    "name": "Ajanta Silent Sweep Minimalist Wall Clock",
    "brand": "Ajanta",
    "category": "home",
    "price": 999,
    "mrp": 1499,
    "stock": 20,
    "image": "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?auto=format&fit=crop&w=800&q=80",
    "description": "12-inch non-ticking silent quartz sweep wall clock with brushed rose-gold bezel and high-contrast dial."
  },
  {
    "name": "IKEA Elloven Bamboo Desk Organizer Tray",
    "brand": "IKEA",
    "category": "home",
    "price": 449,
    "mrp": 749,
    "stock": 28,
    "image": "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    "description": "Multi-compartment natural bamboo desktop valet tray for stationery, notebooks, chargers, and desk accessories."
  },
  {
    "name": "Wipro Garnet Smart Warm LED Night Light",
    "brand": "Wipro",
    "category": "home",
    "price": 599,
    "mrp": 949,
    "stock": 19,
    "image": "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
    "description": "Dusk-to-dawn ambient bedside warm LED night lamp with motion sensor and stepless brightness control."
  },
  {
    "name": "Cetaphil Gentle Skin Hydrating Daily Face Cleanser",
    "brand": "Cetaphil",
    "category": "beauty",
    "price": 299,
    "mrp": 449,
    "stock": 34,
    "image": "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
    "description": "Dermatologist-tested soap-free facial cleanser formulated with niacinamide, panthenol, and hydrating glycerin."
  },
  {
    "name": "Nivea Cocoa Nourish Deep Moisturizing Body Lotion",
    "brand": "Nivea",
    "category": "beauty",
    "price": 399,
    "mrp": 599,
    "stock": 27,
    "image": "https://images.unsplash.com/photo-1608248597359-0e6d526a6c18?auto=format&fit=crop&w=800&q=80",
    "description": "48-hour deep moisture serum lotion enriched with natural cocoa butter, coconut oil, and Vitamin E (400ml)."
  },
  {
    "name": "Laneige Berry Glow Hydrating Lip Care Balm",
    "brand": "Laneige",
    "category": "beauty",
    "price": 149,
    "mrp": 249,
    "stock": 50,
    "image": "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80",
    "description": "Shea and murumuru seed butter pocket lip balm with antioxidant berry fruit complex for all-day moisture."
  },
  {
    "name": "L'Oreal Paris Hyaluron Moisture 72H Hair Shampoo",
    "brand": "L'Oreal Paris",
    "category": "beauty",
    "price": 349,
    "mrp": 529,
    "stock": 29,
    "image": "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=800&q=80",
    "description": "Pure hyaluronic acid hydrating shampoo that plumps dry hair strands with weightless shine and bounce."
  },
  {
    "name": "The Body Shop Shea & Almond Hand Cream Duo",
    "brand": "The Body Shop",
    "category": "beauty",
    "price": 299,
    "mrp": 449,
    "stock": 35,
    "image": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
    "description": "Travel-size pair of non-greasy hand and nail creams made with Community Fair Trade ghanaian shea butter."
  },
  {
    "name": "Eloquent JavaScript: Modern Web Guide (4th Ed.)",
    "brand": "No Starch Press",
    "category": "books",
    "price": 499,
    "mrp": 799,
    "stock": 22,
    "image": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
    "description": "Comprehensive hands-on guide to modern JavaScript ES2024, DOM manipulation, Node.js, and asynchronous programming."
  },
  {
    "name": "Python Crash Course & Practice Workbook",
    "brand": "O'Reilly Media",
    "category": "books",
    "price": 449,
    "mrp": 699,
    "stock": 24,
    "image": "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80",
    "description": "Project-based Python 3 programming workbook covering data structures, automation scripts, APIs, and web apps."
  },
  {
    "name": "The Design of Everyday Things & Thinking Basics",
    "brand": "Penguin Business",
    "category": "books",
    "price": 599,
    "mrp": 899,
    "stock": 16,
    "image": "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
    "description": "Foundational guide to human-centered product design, usability psychology, and practical design thinking."
  },
  {
    "name": "Moleskine Classic Hardcover Productivity Notebook",
    "brand": "Moleskine",
    "category": "books",
    "price": 299,
    "mrp": 449,
    "stock": 36,
    "image": "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80",
    "description": "240-page ivory 100gsm acid-free dotted journal with elastic closure, ribbon bookmark, and expandable back pocket."
  },
  {
    "name": "Word Power Made Easy: Everyday English Vocabulary",
    "brand": "Goyal Publishers",
    "category": "books",
    "price": 349,
    "mrp": 549,
    "stock": 25,
    "image": "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
    "description": "Step-by-step etymology and vocabulary builder with self-assessment quizzes, root words, and usage exercises."
  },
  {
    "name": "Hot Wheels 5-Car Die-Cast Mini Racing Car Set",
    "brand": "Hot Wheels",
    "category": "toys",
    "price": 499,
    "mrp": 799,
    "stock": 26,
    "image": "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?auto=format&fit=crop&w=800&q=80",
    "description": "1:64 scale die-cast metal collector pack of 5 exotic track-ready racing cars with authentic decals."
  },
  {
    "name": "LEGO Classic Creative Brick Building Blocks Starter",
    "brand": "LEGO",
    "category": "toys",
    "price": 899,
    "mrp": 1399,
    "stock": 23,
    "image": "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=80",
    "description": "300-piece colorful interlocking LEGO brick set with wheels, eyes, hinges, and illustrated model guide."
  },
  {
    "name": "GAN 356 RS Stickerless Speed Puzzle Cube",
    "brand": "GAN Cube",
    "category": "toys",
    "price": 249,
    "mrp": 399,
    "stock": 42,
    "image": "https://images.unsplash.com/photo-1591991731833-b4807cf7ef94?auto=format&fit=crop&w=800&q=80",
    "description": "Smooth corner-cutting 3x3 speed cube with frosted ABS stickerless tiles and adjustable GES tension core."
  },
  {
    "name": "Hamleys Honey Velour Soft Plush Teddy Bear",
    "brand": "Hamleys",
    "category": "toys",
    "price": 749,
    "mrp": 1099,
    "stock": 30,
    "image": "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=80",
    "description": "Hypoallergenic 35cm super-soft plush teddy bear crafted with recycled fiber fill and embroidered paws."
  },
  {
    "name": "Skillmatics ColorEraser Magnetic Drawing Board",
    "brand": "Skillmatics",
    "category": "toys",
    "price": 699,
    "mrp": 999,
    "stock": 28,
    "image": "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80",
    "description": "Mess-free 4-color magnetic doodle pad with tethered stylus, geometric stampers, and slide-to-erase bar."
  },
  {
    "name": "Boldfit Anti-Slip 6mm TPE Fitness Yoga Mat",
    "brand": "Boldfit",
    "category": "sports",
    "price": 699,
    "mrp": 1099,
    "stock": 34,
    "image": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80",
    "description": "High-density dual-layer 6mm eco-friendly TPE yoga mat with alignment lines and carry strap."
  },
  {
    "name": "Milton Thermosteel 1000ml Reusable Sports Bottle",
    "brand": "Milton",
    "category": "sports",
    "price": 399,
    "mrp": 699,
    "stock": 44,
    "image": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    "description": "Double-walled copper-lined 304 stainless steel vacuum flask keeping drinks cold or hot for 24 hours."
  },
  {
    "name": "Decathlon Domyos Latex Training Resistance Bands",
    "brand": "Decathlon",
    "category": "sports",
    "price": 599,
    "mrp": 899,
    "stock": 26,
    "image": "https://images.unsplash.com/photo-1598289431512-b97b0917affc?auto=format&fit=crop&w=800&q=80",
    "description": "Set of 5 progressive resistance loop bands (5kg to 25kg) for strength training, mobility, and rehab."
  },
  {
    "name": "Yonex GR 303 Aluminum Badminton Racket Pair",
    "brand": "Yonex",
    "category": "sports",
    "price": 1599,
    "mrp": 2299,
    "stock": 18,
    "image": "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80",
    "description": "Pair of low-torsion steel-shaft Yonex badminton rackets with full head covers and 3 nylon shuttlecocks."
  },
  {
    "name": "Nivia Ball-Bearing Speed Skipping Rope Adjustable",
    "brand": "Nivia",
    "category": "sports",
    "price": 299,
    "mrp": 499,
    "stock": 38,
    "image": "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80",
    "description": "Tangle-free PVC-coated steel cable jump rope with 360-degree ball bearings and foam grip handles."
  },
  {
    "name": "Quaker 100% Whole Grain Rolled Oats Pack (1.5kg)",
    "brand": "Quaker",
    "category": "grocery",
    "price": 249,
    "mrp": 349,
    "stock": 45,
    "image": "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=800&q=80",
    "description": "Soluble beta-glucan fiber rich 100% natural wholegrain oats for heart-healthy porridge and smoothies."
  },
  {
    "name": "Happilo Premium Californian Roasted Almonds Pack",
    "brand": "Happilo",
    "category": "grocery",
    "price": 549,
    "mrp": 749,
    "stock": 26,
    "image": "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80",
    "description": "Dry-roasted lightly salted crunchy California nonpareil almonds rich in Vitamin E and plant protein (500g)."
  },
  {
    "name": "India Gate Classic Aged Everyday Basmati Rice (5kg)",
    "brand": "India Gate",
    "category": "grocery",
    "price": 799,
    "mrp": 1099,
    "stock": 23,
    "image": "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
    "description": "2-year aged extra-long grain Himalayan foothills basmati rice with delicate aroma and fluffy texture."
  },
  {
    "name": "Pintola All-Natural Unsweetened Crunchy Peanut Butter",
    "brand": "Pintola",
    "category": "grocery",
    "price": 349,
    "mrp": 499,
    "stock": 31,
    "image": "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=800&q=80",
    "description": "100% roasted high-oleic peanuts with 30g protein per 100g, zero added sugar, and zero hydrogenated oils."
  },
  {
    "name": "Twinings Pure Camomile & Peppermint Assorted Herbal Tea",
    "brand": "Twinings",
    "category": "grocery",
    "price": 299,
    "mrp": 449,
    "stock": 28,
    "image": "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80",
    "description": "25 individually wrapped caffeine-free herbal infusion tea bags with calming chamomile, lemon, and mint."
  },
  {
    "name": "Razer DeathAdder Essential Chroma RGB Gaming Mouse",
    "brand": "Razer",
    "category": "gaming",
    "price": 1199,
    "mrp": 1699,
    "stock": 21,
    "image": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80",
    "description": "6400 DPI optical sensor ergonomic esports mouse with 5 Hyperesponse programmable buttons and mechanical switches."
  },
  {
    "name": "Keychron K2 Hot-Swappable Mechanical Style Keyboard",
    "brand": "Keychron",
    "category": "gaming",
    "price": 2499,
    "mrp": 3499,
    "stock": 15,
    "image": "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80",
    "description": "75% compact 84-key tactile mechanical keyboard with PBT double-shot keycaps, RGB backlight, and Mac/Windows toggle."
  },
  {
    "name": "HyperX Cloud Stinger 2 DTS Surround Gaming Headset",
    "brand": "HyperX",
    "category": "gaming",
    "price": 1899,
    "mrp": 2699,
    "stock": 18,
    "image": "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80",
    "description": "50mm directional neodymium drivers, memory foam ear cushions, and swivel-to-mute noise-cancelling boom mic."
  },
  {
    "name": "PowerA Molded EVA Controller Grip Case",
    "brand": "PowerA",
    "category": "gaming",
    "price": 549,
    "mrp": 899,
    "stock": 24,
    "image": "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=800&q=80",
    "description": "Hard-shell zippered travel case with fleece-lined molded interior for Xbox, DualSense, and PC gamepads."
  },
  {
    "name": "SteelSeries QcK Heavy Stitched Desk Mouse Pad XL",
    "brand": "SteelSeries",
    "category": "gaming",
    "price": 699,
    "mrp": 999,
    "stock": 37,
    "image": "https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?auto=format&fit=crop&w=800&q=80",
    "description": "900x400x4mm micro-woven cloth extended gaming desk mat with non-slip rubber base and fray-proof stitched edges."
  },
  {
    "name": "Factor Notes Hardbound Daily Planner 2027",
    "brand": "Factor Notes",
    "category": "other",
    "price": 399,
    "mrp": 599,
    "stock": 29,
    "image": "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80",
    "description": "12-month goal planner with habit trackers, monthly budget sheets, sticker pages, and 100gsm bleed-proof paper."
  },
  {
    "name": "DailyObjects Water-Resistant Travel Toiletry Pouch",
    "brand": "DailyObjects",
    "category": "other",
    "price": 549,
    "mrp": 849,
    "stock": 23,
    "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    "description": "Ripstop nylon hanging dopp kit with waterproof TPU pocket, elastic bottle loops, and YKK zippers."
  },
  {
    "name": "Reusable Shopping Tote",
    "brand": "EcoRight",
    "category": "other",
    "price": 299,
    "mrp": 499,
    "stock": 41,
    "image": "https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=800&q=80",
    "description": "Heavy-duty 12oz organic GOTS-certified cotton canvas grocery and everyday carry tote bag with inner zip pocket."
  },
  {
    "name": "iQOO Z9x 5G Snapdragon Aero Compact Phone",
    "brand": "iQOO",
    "category": "mobiles",
    "price": 10999,
    "mrp": 13999,
    "stock": 15,
    "image": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?auto=format&fit=crop&w=800&q=80",
    "description": "Snapdragon 6 Gen 1 4nm 5G processor, ultra-slim 7.99mm body with 6000mAh battery, and 44W FlashCharge."
  },
  {
    "name": "POCO X6 Pro 5G Orbit Max 256GB Phone",
    "brand": "POCO",
    "category": "mobiles",
    "price": 23999,
    "mrp": 28999,
    "stock": 8,
    "image": "https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=800&q=80",
    "description": "Dimensity 8300-Ultra flagship processor, 1.5K 120Hz Flow AMOLED display, 256GB UFS 4.0 storage, and 64MP OIS camera."
  },
  {
    "name": "Samsung Galaxy A15 5G City View Smartphone",
    "brand": "Samsung",
    "category": "mobiles",
    "price": 14999,
    "mrp": 17999,
    "stock": 21,
    "image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80",
    "description": "Vision Booster Super AMOLED display, 50MP VDIS triple camera, Knox Vault security, and 4 generations of OS upgrades."
  },
  {
    "name": "Lenovo IdeaPad Slim 3 Campus 14 Notebook",
    "brand": "Lenovo",
    "category": "laptops",
    "price": 37999,
    "mrp": 45999,
    "stock": 12,
    "image": "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=80",
    "description": "14-inch FHD IPS 300-nit anti-glare laptop with Intel Core i3-1305U, 8GB LPDDR5 RAM, 512GB SSD, and privacy shutter."
  },
  {
    "name": "Dell G16 Core i7 Developer 16 Laptop",
    "brand": "Dell",
    "category": "laptops",
    "price": 72999,
    "mrp": 86999,
    "stock": 6,
    "image": "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=800&q=80",
    "description": "16-inch QHD+ 165Hz developer and workstation laptop with 32GB DDR5 RAM, 1TB NVMe SSD, and vapor chamber cooling."
  },
  {
    "name": "LG Gram 14 Travel Light Ultrabook",
    "brand": "LG",
    "category": "laptops",
    "price": 55999,
    "mrp": 66999,
    "stock": 9,
    "image": "ultrabook-laptop.jpg",
    "description": "Featherweight 999g magnesium-alloy Travel Light Ultrabook with 72Wh 24-hour battery, WUXGA IPS screen, and Thunderbolt 4."
  },
  {
    "name": "SanDisk Extreme Portable SSD 512GB",
    "brand": "SanDisk",
    "category": "electronics",
    "price": 3299,
    "mrp": 4499,
    "stock": 17,
    "image": "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80",
    "description": "Up to 1050MB/s NVMe read speeds with IP65 water/dust resistance, 3-meter drop protection, and 256-bit AES encryption."
  },
  {
    "name": "Sony WH-CH720N Noise-Isolating Headphones",
    "brand": "Sony",
    "category": "electronics",
    "price": 2199,
    "mrp": 2999,
    "stock": 18,
    "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    "description": "192g ultra-lightweight wireless over-ear headphones with Integrated Processor V1 noise cancelling and 35-hour battery."
  },
  {
    "name": "TP-Link Tapo P110 Energy Monitoring Smart Desk Plug",
    "brand": "TP-Link",
    "category": "electronics",
    "price": 999,
    "mrp": 1499,
    "stock": 25,
    "image": "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80",
    "description": "Wi-Fi smart socket with real-time kWh power consumption tracking, voice control, and programmable timer schedules."
  },
  {
    "name": "Uniqlo U Airism Oversized Cotton Tee",
    "brand": "Uniqlo",
    "category": "fashion",
    "price": 799,
    "mrp": 1199,
    "stock": 35,
    "image": "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80",
    "description": "Smooth cotton exterior with moisture-wicking AIRism inner yarn in a modern drop-shoulder relaxed silhouette."
  },
  {
    "name": "Marks & Spencer Pure European Casual Linen Trousers",
    "brand": "Marks & Spencer",
    "category": "fashion",
    "price": 1699,
    "mrp": 2299,
    "stock": 21,
    "image": "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80",
    "description": "Breathable flax linen tailored drawstring trousers designed for warm-weather comfort and effortless styling."
  },
  {
    "name": "Wrangler Icons 124MJ Trucker Denim Layer Jacket",
    "brand": "Wrangler",
    "category": "fashion",
    "price": 2499,
    "mrp": 3499,
    "stock": 13,
    "image": "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=80",
    "description": "Vintage-wash 13oz broken-twill denim jacket with copper shank buttons, chest flap pockets, and waist tabs."
  },
  {
    "name": "Crocs Classic Slide Lightweight Slip-On Sandals",
    "brand": "Crocs",
    "category": "footwear",
    "price": 849,
    "mrp": 1299,
    "stock": 26,
    "image": "https://images.unsplash.com/photo-1562183241-b937e95585b6?auto=format&fit=crop&w=800&q=80",
    "description": "Buoyant Croslite foam pool and everyday slides with massaging footbed nubs and easy-clean water-friendly build."
  },
  {
    "name": "Vans Old Skool Suede & Urban Canvas Trainers",
    "brand": "Vans",
    "category": "footwear",
    "price": 1599,
    "mrp": 2199,
    "stock": 24,
    "image": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80",
    "description": "Low-top skate sneakers with reinforced toe caps, padded ankle collars, iconic side stripe, and waffle rubber outsoles."
  },
  {
    "name": "Nike Everyday Plus Cushioned Sports Socks Pack (3 Pairs)",
    "brand": "Nike",
    "category": "footwear",
    "price": 399,
    "mrp": 649,
    "stock": 48,
    "image": "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=800&q=80",
    "description": "Dri-FIT moisture-wicking crew socks with targeted heel/forefoot terry cushioning and arch support band."
  },
  {
    "name": "Casio Vintage A168WA Retro Digital Wristwatch",
    "brand": "Casio",
    "category": "watch",
    "price": 1199,
    "mrp": 1699,
    "stock": 18,
    "image": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80",
    "description": "Iconic 1980s heritage stainless steel digital watch with Electro-Luminescence turquoise backlight and 7-year battery."
  },
  {
    "name": "Timex Marlin Chronograph Classic Leather Strap Watch",
    "brand": "Timex",
    "category": "watch",
    "price": 2199,
    "mrp": 2999,
    "stock": 14,
    "image": "https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=800&q=80",
    "description": "Domed acrylic crystal dress chronograph with tachymeter scale and full-grain brown leather strap."
  },
  {
    "name": "Amazfit Bip 5 GPS Fitness Activity Watch",
    "brand": "Amazfit",
    "category": "watch",
    "price": 2699,
    "mrp": 3599,
    "stock": 11,
    "image": "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80",
    "description": "4-satellite GPS fitness smartwatch with 1.91-inch curved display, Zepp OS 2.0, heart-rate tracking, and 10-day battery."
  },
  {
    "name": "Belkin BoostCharge Pro 2m Braided USB-C Cable",
    "brand": "Belkin",
    "category": "accessories",
    "price": 329,
    "mrp": 499,
    "stock": 44,
    "image": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80",
    "description": "USB-IF certified double-braided nylon 100W Power Delivery fast charging cord with magnetic cable management strap."
  },
  {
    "name": "Peak Design Accordion Travel Tech Organizer Pouch",
    "brand": "Peak Design",
    "category": "accessories",
    "price": 899,
    "mrp": 1399,
    "stock": 29,
    "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    "description": "Origami-style 180-degree clamshell tech pouch made from 100% recycled weatherproof 200D nylon canvas."
  },
  {
    "name": "Portronics My Buddy K6 Aluminum Laptop Cooling Stand",
    "brand": "Portronics",
    "category": "accessories",
    "price": 1199,
    "mrp": 1799,
    "stock": 19,
    "image": "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80",
    "description": "7-level height-adjustable ventilated aluminum laptop riser supporting 10 to 17-inch notebooks up to 20kg."
  },
  {
    "name": "Borosil CarryFresh Insulated Stainless Lunch Box Set",
    "brand": "Borosil",
    "category": "home",
    "price": 1099,
    "mrp": 1599,
    "stock": 22,
    "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "description": "Set of 3 spill-proof food-grade 304 stainless steel containers (380ml each) in a washable insulated carry bag."
  },
  {
    "name": "D'Decor Waffle-Weave Cotton Cozy Throw Blanket",
    "brand": "D'Decor",
    "category": "home",
    "price": 1499,
    "mrp": 2099,
    "stock": 16,
    "image": "https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=800&q=80",
    "description": "Textured honeycomb waffle-weave 100% organic cotton sofa throw blanket with hand-knotted fringe trim (130x170cm)."
  },
  {
    "name": "Ugaoo Ceramic Self-Watering Minimal Table Plant Pot",
    "brand": "Ugaoo",
    "category": "home",
    "price": 499,
    "mrp": 799,
    "stock": 31,
    "image": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80",
    "description": "Matte terracotta-white kiln-fired ceramic indoor planter pot with removable acacia wood drainage saucer."
  },
  {
    "name": "Innisfree Jeju 99% Revitalizing Aloe Moisture Gel",
    "brand": "Innisfree",
    "category": "beauty",
    "price": 349,
    "mrp": 549,
    "stock": 33,
    "image": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
    "description": "Soothing multi-purpose gel infused with 99% organic Jeju island aloe vera leaf extract for sun-exposed skin and hair."
  },
  {
    "name": "Love Beauty & Planet Argan Oil Daily Hair Conditioner",
    "brand": "Love Beauty & Planet",
    "category": "beauty",
    "price": 399,
    "mrp": 599,
    "stock": 27,
    "image": "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=800&q=80",
    "description": "Sulfate-free and paraben-free frizz-control conditioner blended with golden Moroccan argan oil and French lavender."
  },
  {
    "name": "Minimalist Marula Oil 05% Gentle Face Moisturizer",
    "brand": "Minimalist",
    "category": "beauty",
    "price": 449,
    "mrp": 699,
    "stock": 30,
    "image": "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=800&q=80",
    "description": "Fragrance-free barrier-repair daily facial moisturizer with 5% Marula oil, hyaluronic acid, and Vitamin F."
  },
  {
    "name": "Cracking the Coding Interview & Data Structures Practice Guide",
    "brand": "Careercup Press",
    "category": "books",
    "price": 649,
    "mrp": 949,
    "stock": 24,
    "image": "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=800&q=80",
    "description": "189 programming interview problems and step-by-step walkthroughs covering trees, graphs, dynamic programming, and system design."
  },
  {
    "name": "CSS In Depth: Modern CSS Handbook (2nd Edition)",
    "brand": "Manning Publications",
    "category": "books",
    "price": 599,
    "mrp": 899,
    "stock": 22,
    "image": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
    "description": "Master CSS Grid, Flexbox, container queries, custom properties, fluid typography, and scalable design systems."
  },
  {
    "name": "Brustro Artists 160GSM Wiro Creative Sketching Journal",
    "brand": "Brustro",
    "category": "books",
    "price": 379,
    "mrp": 599,
    "stock": 38,
    "image": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    "description": "A5 cold-pressed archival acid-free mixed-media sketchbook suitable for graphite, ink, charcoal, and light watercolor."
  },
  {
    "name": "Melissa & Doug Geometric Stacker Wooden Shape Puzzle",
    "brand": "Melissa & Doug",
    "category": "toys",
    "price": 649,
    "mrp": 949,
    "stock": 29,
    "image": "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
    "description": "25-piece solid birchwood Montessori color and shape sorting board painted with non-toxic water-based dyes."
  },
  {
    "name": "Ravensburger Wildlife Illustrated Memory Matching Cards",
    "brand": "Ravensburger",
    "category": "toys",
    "price": 349,
    "mrp": 549,
    "stock": 35,
    "image": "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80",
    "description": "64 thick linen-finish picture tiles featuring hand-illustrated animals for family memory and concentration play."
  },
  {
    "name": "Cosco All-Court Hand-Stitched Soft Training Ball",
    "brand": "Cosco",
    "category": "sports",
    "price": 499,
    "mrp": 799,
    "stock": 22,
    "image": "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80",
    "description": "Size 5 cushioned PU training football with high air-retention latex bladder for grass and turf practice."
  },
  {
    "name": "Manduka Align Cotton D-Ring Yoga Stretching Strap",
    "brand": "Manduka",
    "category": "sports",
    "price": 349,
    "mrp": 549,
    "stock": 32,
    "image": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
    "description": "8-foot unbleached natural cotton yoga belt with heavy-duty zinc alloy buckle for assisted flexibility poses."
  },
  {
    "name": "True Elements 9-in-1 Berries & Seeds Mixed Trail Snack Pack",
    "brand": "True Elements",
    "category": "grocery",
    "price": 429,
    "mrp": 629,
    "stock": 31,
    "image": "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80",
    "description": "Antioxidant trail mix of cranberries, blueberries, pumpkin seeds, flax, almonds, cashews, and walnuts (500g)."
  },
  {
    "name": "Slurrp Farm Sprouted Ragi & Almond Millet Breakfast Porridge",
    "brand": "Slurrp Farm",
    "category": "grocery",
    "price": 289,
    "mrp": 449,
    "stock": 38,
    "image": "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=800&q=80",
    "description": "Calcium-rich sprouted finger millet, jowar, and real almond powder instant breakfast mix with zero refined sugar."
  },
  {
    "name": "Govee Flow Plus Smart Wi-Fi RGB Desk Light Bar",
    "brand": "Govee",
    "category": "gaming",
    "price": 1799,
    "mrp": 2499,
    "stock": 16,
    "image": "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    "description": "Dual RGBICW ambient monitor light bars with reactive music-sync microphone and 40+ dynamic scene presets."
  },
  {
    "name": "8BitDo Ultimate C Hall-Effect Wired USB Game Controller",
    "brand": "8BitDo",
    "category": "gaming",
    "price": 1999,
    "mrp": 2799,
    "stock": 20,
    "image": "https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=800&q=80",
    "description": "Drift-free Hall Effect joysticks, non-linear impulse triggers, rumble vibration, and plug-and-play Windows/Steam Deck support."
  },
  {
    "name": "Muji Parachute Nylon Compression Travel Packing Cube Set",
    "brand": "Muji",
    "category": "other",
    "price": 1099,
    "mrp": 1599,
    "stock": 25,
    "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    "description": "Set of 4 ultralight breathable mesh-top gusseted luggage organizer cubes for wrinkle-free suitcase packing."
  },
  {
    "name": "Classmate Pulse A4 Spiral Reusable Writing Notebook Set (Pack of 4)",
    "brand": "Classmate",
    "category": "other",
    "price": 499,
    "mrp": 749,
    "stock": 33,
    "image": "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80",
    "description": "4-pack of 180-page elemental-chlorine-free 70gsm ruled spiral notebooks with durable poly-prop covers."
  }
];
module.exports = Object.freeze(products.map(item => Object.freeze(item)));
