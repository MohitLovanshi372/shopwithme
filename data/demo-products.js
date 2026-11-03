/** Illustrative sample catalog; prices and quantities are NOT live offers. */
'use strict';
const products = [
  {
    "name": "Smart Watch",
    "brand": "Firebolt",
    "category": "watch",
    "price": 1999,
    "mrp": 2499,
    "stock": 25,
    "image": "Screenshot_2025_1128_194841.png",
    "description": "Digital-style wristwatch for the ShopWithMe sample collection."
  },
  {
    "name": "Wireless Earbuds",
    "brand": "Boat",
    "category": "accessories",
    "price": 1499,
    "mrp": 1999,
    "stock": 30,
    "image": "Screenshot_2025_1128_195235.png",
    "description": "Compact wireless earbuds in the sample audio collection."
  },
  {
    "name": "Fashion T-Shirt",
    "brand": "Puma",
    "category": "fashion",
    "price": 699,
    "mrp": 999,
    "stock": 40,
    "image": "19784636_1200_A.jpg",
    "description": "Casual short-sleeve t-shirt for everyday styling."
  },
  {
    "name": "Keyboard",
    "brand": "HP",
    "category": "electronics",
    "price": 499,
    "mrp": 799,
    "stock": 20,
    "image": "download.jpeg",
    "description": "Compact computer keyboard for desktop workspaces."
  },
  {
    "name": "Mobile Cover",
    "brand": "Spigen",
    "category": "accessories",
    "price": 299,
    "mrp": 499,
    "stock": 60,
    "image": "Screenshot_2025_1128_200458.png",
    "description": "Phone protective cover from the original demo catalog."
  },
  {
    "name": "ASUS Gaming V16 Laptop",
    "brand": "ASUS",
    "category": "electronics",
    "price": 77999,
    "mrp": 86499,
    "stock": 6,
    "image": "Screenshot_2025_1128_201134.png",
    "description": "Original demo laptop listing with illustrative price and stock."
  },
  {
    "name": "Classic Analog Watch",
    "brand": "SWM Time",
    "category": "watch",
    "price": 899,
    "mrp": 1299,
    "stock": 19,
    "image": "",
    "description": "Minimal dial wristwatch with a timeless everyday look."
  },
  {
    "name": "Digital Sports Watch",
    "brand": "SWM Time",
    "category": "watch",
    "price": 1299,
    "mrp": 1799,
    "stock": 15,
    "image": "",
    "description": "Sport-inspired wristwatch with an easy-to-read digital face."
  },
  {
    "name": "Minimalist Mesh Watch",
    "brand": "SWM Time",
    "category": "watch",
    "price": 1599,
    "mrp": 2299,
    "stock": 14,
    "image": "",
    "description": "Slim wristwatch with a mesh-inspired strap."
  },
  {
    "name": "Kids Color Watch",
    "brand": "SWM Time",
    "category": "watch",
    "price": 599,
    "mrp": 899,
    "stock": 21,
    "image": "",
    "description": "Colorful, lightweight watch design for younger wearers."
  },
  {
    "name": "USB-C Charging Cable",
    "brand": "SWM Gear",
    "category": "accessories",
    "price": 249,
    "mrp": 399,
    "stock": 55,
    "image": "",
    "description": "Flexible charging cable for compatible USB-C devices."
  },
  {
    "name": "Laptop Sleeve 15 inch",
    "brand": "SWM Gear",
    "category": "accessories",
    "price": 749,
    "mrp": 1199,
    "stock": 23,
    "image": "",
    "description": "Padded sleeve for carrying a laptop and small essentials."
  },
  {
    "name": "Wireless Mouse",
    "brand": "SWM Gear",
    "category": "accessories",
    "price": 649,
    "mrp": 999,
    "stock": 40,
    "image": "",
    "description": "Compact wireless mouse for home and office use."
  },
  {
    "name": "Phone Stand Adjustable",
    "brand": "SWM Gear",
    "category": "accessories",
    "price": 349,
    "mrp": 599,
    "stock": 35,
    "image": "",
    "description": "Foldable desk stand for phones and video calls."
  },
  {
    "name": "Power Bank 10000mAh",
    "brand": "SWM Gear",
    "category": "accessories",
    "price": 1499,
    "mrp": 2199,
    "stock": 16,
    "image": "",
    "description": "Portable backup charging accessory for compatible devices."
  },
  {
    "name": "Cotton Casual Shirt",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 1099,
    "mrp": 1599,
    "stock": 21,
    "image": "",
    "description": "Relaxed button-down shirt for everyday outfits."
  },
  {
    "name": "Unisex Graphic Hoodie",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 1799,
    "mrp": 2499,
    "stock": 18,
    "image": "",
    "description": "Comfortable hoodie with a graphic-inspired front."
  },
  {
    "name": "Everyday Denim Jeans",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 1499,
    "mrp": 2199,
    "stock": 24,
    "image": "",
    "description": "Classic denim jeans with a casual fit."
  },
  {
    "name": "Summer Kurta",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 999,
    "mrp": 1499,
    "stock": 22,
    "image": "",
    "description": "Lightweight kurta for relaxed daily wear."
  },
  {
    "name": "Soft Cotton Polo",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 899,
    "mrp": 1399,
    "stock": 30,
    "image": "",
    "description": "Short-sleeve polo shirt with a neat collar."
  },
  {
    "name": "Casual Backpack",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 1299,
    "mrp": 1999,
    "stock": 19,
    "image": "",
    "description": "Everyday backpack with organized storage pockets."
  },
  {
    "name": "Bluetooth Portable Speaker",
    "brand": "SWM Tech",
    "category": "electronics",
    "price": 1899,
    "mrp": 2799,
    "stock": 18,
    "image": "",
    "description": "Portable speaker for wireless audio in personal spaces."
  },
  {
    "name": "1080p Webcam",
    "brand": "SWM Tech",
    "category": "electronics",
    "price": 1599,
    "mrp": 2399,
    "stock": 13,
    "image": "",
    "description": "USB webcam for online meetings and classes."
  },
  {
    "name": "LED Desk Lamp",
    "brand": "SWM Tech",
    "category": "electronics",
    "price": 799,
    "mrp": 1299,
    "stock": 28,
    "image": "",
    "description": "Adjustable desk lamp for reading and study."
  },
  {
    "name": "USB Hub 4 Port",
    "brand": "SWM Tech",
    "category": "electronics",
    "price": 549,
    "mrp": 899,
    "stock": 33,
    "image": "",
    "description": "Compact USB hub for connecting accessories."
  },
  {
    "name": "Wireless Keyboard Combo",
    "brand": "SWM Tech",
    "category": "electronics",
    "price": 1999,
    "mrp": 2999,
    "stock": 14,
    "image": "",
    "description": "Wireless keyboard and mouse bundle for workstations."
  },
  {
    "name": "Nova Lite 5G Smartphone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 11999,
    "mrp": 14999,
    "stock": 11,
    "image": "",
    "description": "Demo smartphone with a modern 5G-ready design."
  },
  {
    "name": "Nova Pro 5G Smartphone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 21999,
    "mrp": 26999,
    "stock": 8,
    "image": "",
    "description": "Sample smartphone positioned for everyday multitasking."
  },
  {
    "name": "Pocket Mini Smartphone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 6999,
    "mrp": 8999,
    "stock": 17,
    "image": "",
    "description": "Compact entry-level smartphone demo listing."
  },
  {
    "name": "Edge 128GB Smartphone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 15999,
    "mrp": 19999,
    "stock": 14,
    "image": "",
    "description": "Sample handset with 128GB storage as a catalog concept."
  },
  {
    "name": "Vision Plus Smartphone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 24999,
    "mrp": 29999,
    "stock": 10,
    "image": "",
    "description": "Modern display-focused smartphone example."
  },
  {
    "name": "Battery Max Smartphone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 12999,
    "mrp": 16999,
    "stock": 0,
    "image": "",
    "description": "Sample handset focused on all-day usage; currently out of stock in the demo."
  },
  {
    "name": "Camera Focus Smartphone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 18999,
    "mrp": 23999,
    "stock": 9,
    "image": "",
    "description": "Mobile product concept with camera-oriented styling."
  },
  {
    "name": "Student Everyday Laptop",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 34999,
    "mrp": 42999,
    "stock": 10,
    "image": "",
    "description": "General-purpose notebook for online classes and study."
  },
  {
    "name": "Slim Office Laptop",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 43999,
    "mrp": 52999,
    "stock": 8,
    "image": "",
    "description": "Thin portable notebook concept for office workflows."
  },
  {
    "name": "Creator 15 Laptop",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 65999,
    "mrp": 78999,
    "stock": 5,
    "image": "",
    "description": "Laptop concept for content creation and multitasking."
  },
  {
    "name": "Compact 13 Laptop",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 49999,
    "mrp": 59999,
    "stock": 7,
    "image": "",
    "description": "Lightweight notebook for studying and travel."
  },
  {
    "name": "Gaming Performance Laptop",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 79999,
    "mrp": 94999,
    "stock": 4,
    "image": "",
    "description": "Sample high-performance laptop listing for gaming setups."
  },
  {
    "name": "2-in-1 Flex Laptop",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 62999,
    "mrp": 74999,
    "stock": 6,
    "image": "",
    "description": "Convertible notebook design for versatile everyday use."
  },
  {
    "name": "Everyday Running Shoes",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 1799,
    "mrp": 2499,
    "stock": 26,
    "image": "",
    "description": "Lightweight everyday athletic shoe design."
  },
  {
    "name": "Classic White Sneakers",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 1699,
    "mrp": 2399,
    "stock": 31,
    "image": "",
    "description": "Versatile sneakers for casual outfits."
  },
  {
    "name": "Comfort Walking Sandals",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 899,
    "mrp": 1399,
    "stock": 24,
    "image": "",
    "description": "Open footwear designed for comfortable casual walking."
  },
  {
    "name": "Canvas Low-Top Shoes",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 1299,
    "mrp": 1899,
    "stock": 27,
    "image": "",
    "description": "Simple canvas-style footwear for daily wear."
  },
  {
    "name": "Slip-On Everyday Shoes",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 1499,
    "mrp": 2099,
    "stock": 20,
    "image": "",
    "description": "Convenient slip-on shoes for casual use."
  },
  {
    "name": "Trail Inspired Trainers",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 2299,
    "mrp": 3299,
    "stock": 12,
    "image": "",
    "description": "Outdoor-inspired trainers for relaxed active styling."
  },
  {
    "name": "Ceramic Coffee Mug Set",
    "brand": "SWM Living",
    "category": "home",
    "price": 699,
    "mrp": 999,
    "stock": 32,
    "image": "",
    "description": "Set of ceramic-inspired mugs for home beverage service."
  },
  {
    "name": "Cotton Bed Sheet Set",
    "brand": "SWM Living",
    "category": "home",
    "price": 1699,
    "mrp": 2399,
    "stock": 23,
    "image": "",
    "description": "Coordinated bedding set with a soft cotton feel."
  },
  {
    "name": "Decorative Cushion Set",
    "brand": "SWM Living",
    "category": "home",
    "price": 899,
    "mrp": 1299,
    "stock": 22,
    "image": "",
    "description": "Small matching cushions for sofas and chairs."
  },
  {
    "name": "Wall Clock Minimal",
    "brand": "SWM Living",
    "category": "home",
    "price": 999,
    "mrp": 1499,
    "stock": 20,
    "image": "",
    "description": "Clean-lined wall clock for living spaces."
  },
  {
    "name": "Desk Organizer Tray",
    "brand": "SWM Living",
    "category": "home",
    "price": 449,
    "mrp": 749,
    "stock": 28,
    "image": "",
    "description": "Practical storage tray to organize small desktop items."
  },
  {
    "name": "LED Night Light",
    "brand": "SWM Living",
    "category": "home",
    "price": 599,
    "mrp": 949,
    "stock": 19,
    "image": "",
    "description": "Soft ambient bedside light for a cozy room."
  },
  {
    "name": "Daily Face Cleanser",
    "brand": "SWM Care",
    "category": "beauty",
    "price": 299,
    "mrp": 449,
    "stock": 34,
    "image": "",
    "description": "Gentle everyday cleansing product concept."
  },
  {
    "name": "Moisturizing Body Lotion",
    "brand": "SWM Care",
    "category": "beauty",
    "price": 399,
    "mrp": 599,
    "stock": 27,
    "image": "",
    "description": "Daily body care lotion with a simple demo description."
  },
  {
    "name": "Lip Care Balm",
    "brand": "SWM Care",
    "category": "beauty",
    "price": 149,
    "mrp": 249,
    "stock": 50,
    "image": "",
    "description": "Pocket-size lip care balm for daily use."
  },
  {
    "name": "Hair Care Shampoo",
    "brand": "SWM Care",
    "category": "beauty",
    "price": 349,
    "mrp": 529,
    "stock": 29,
    "image": "",
    "description": "Everyday shampoo listing for routine hair care."
  },
  {
    "name": "Hand Cream Duo",
    "brand": "SWM Care",
    "category": "beauty",
    "price": 299,
    "mrp": 449,
    "stock": 35,
    "image": "",
    "description": "Two small hand creams for regular skincare."
  },
  {
    "name": "Beginner JavaScript Guide",
    "brand": "SWM Reads",
    "category": "books",
    "price": 499,
    "mrp": 799,
    "stock": 22,
    "image": "",
    "description": "Introductory book concept covering web programming basics."
  },
  {
    "name": "Python Practice Workbook",
    "brand": "SWM Reads",
    "category": "books",
    "price": 449,
    "mrp": 699,
    "stock": 24,
    "image": "",
    "description": "Workbook-style exercises for Python learners."
  },
  {
    "name": "Design Thinking Basics",
    "brand": "SWM Reads",
    "category": "books",
    "price": 599,
    "mrp": 899,
    "stock": 16,
    "image": "",
    "description": "Creative problem-solving reading material for beginners."
  },
  {
    "name": "Productivity Notebook",
    "brand": "SWM Reads",
    "category": "books",
    "price": 299,
    "mrp": 449,
    "stock": 36,
    "image": "",
    "description": "Paper notebook for goals, ideas and everyday planning."
  },
  {
    "name": "Everyday English Vocabulary",
    "brand": "SWM Reads",
    "category": "books",
    "price": 349,
    "mrp": 549,
    "stock": 25,
    "image": "",
    "description": "Practice-oriented English vocabulary reference."
  },
  {
    "name": "Mini Racing Car Set",
    "brand": "SWM Play",
    "category": "toys",
    "price": 499,
    "mrp": 799,
    "stock": 26,
    "image": "",
    "description": "Pack of colorful toy-sized racing cars."
  },
  {
    "name": "Building Blocks Starter",
    "brand": "SWM Play",
    "category": "toys",
    "price": 899,
    "mrp": 1399,
    "stock": 23,
    "image": "",
    "description": "Creative building blocks set for imaginative play."
  },
  {
    "name": "Puzzle Cube Colorful",
    "brand": "SWM Play",
    "category": "toys",
    "price": 249,
    "mrp": 399,
    "stock": 42,
    "image": "",
    "description": "Color-matching cube puzzle for recreational play."
  },
  {
    "name": "Soft Plush Bear",
    "brand": "SWM Play",
    "category": "toys",
    "price": 749,
    "mrp": 1099,
    "stock": 30,
    "image": "",
    "description": "Soft toy bear designed for gifting and decor."
  },
  {
    "name": "Magnetic Drawing Board",
    "brand": "SWM Play",
    "category": "toys",
    "price": 699,
    "mrp": 999,
    "stock": 28,
    "image": "",
    "description": "Reusable drawing board for creative doodles."
  },
  {
    "name": "Fitness Yoga Mat",
    "brand": "SWM Active",
    "category": "sports",
    "price": 699,
    "mrp": 1099,
    "stock": 34,
    "image": "",
    "description": "Comfortable mat for yoga and stretching routines."
  },
  {
    "name": "Reusable Sports Bottle",
    "brand": "SWM Active",
    "category": "sports",
    "price": 399,
    "mrp": 699,
    "stock": 44,
    "image": "",
    "description": "Portable water bottle for everyday hydration."
  },
  {
    "name": "Training Resistance Bands",
    "brand": "SWM Active",
    "category": "sports",
    "price": 599,
    "mrp": 899,
    "stock": 26,
    "image": "",
    "description": "Light resistance-band set for general fitness."
  },
  {
    "name": "Badminton Racket Pair",
    "brand": "SWM Active",
    "category": "sports",
    "price": 1599,
    "mrp": 2299,
    "stock": 18,
    "image": "",
    "description": "Two-racket badminton set for recreational games."
  },
  {
    "name": "Skipping Rope Adjustable",
    "brand": "SWM Active",
    "category": "sports",
    "price": 299,
    "mrp": 499,
    "stock": 38,
    "image": "",
    "description": "Adjustable jump rope for general fitness routines."
  },
  {
    "name": "Whole Grain Oats Pack",
    "brand": "SWM Pantry",
    "category": "grocery",
    "price": 249,
    "mrp": 349,
    "stock": 45,
    "image": "",
    "description": "Pantry staple for breakfast recipes."
  },
  {
    "name": "Roasted Almonds Pack",
    "brand": "SWM Pantry",
    "category": "grocery",
    "price": 549,
    "mrp": 749,
    "stock": 26,
    "image": "",
    "description": "Packaged roasted almonds for snacking."
  },
  {
    "name": "Everyday Basmati Rice",
    "brand": "SWM Pantry",
    "category": "grocery",
    "price": 799,
    "mrp": 1099,
    "stock": 23,
    "image": "",
    "description": "Sample packaged rice for home cooking."
  },
  {
    "name": "Natural Peanut Butter",
    "brand": "SWM Pantry",
    "category": "grocery",
    "price": 349,
    "mrp": 499,
    "stock": 31,
    "image": "",
    "description": "Spread-style pantry item for everyday meals."
  },
  {
    "name": "Assorted Herbal Tea",
    "brand": "SWM Pantry",
    "category": "grocery",
    "price": 299,
    "mrp": 449,
    "stock": 28,
    "image": "",
    "description": "Selection of caffeine-free herbal tea flavors."
  },
  {
    "name": "RGB Gaming Mouse",
    "brand": "SWM PlayTech",
    "category": "gaming",
    "price": 1199,
    "mrp": 1699,
    "stock": 21,
    "image": "",
    "description": "Gaming-style mouse with colorful illumination."
  },
  {
    "name": "Mechanical Style Keyboard",
    "brand": "SWM PlayTech",
    "category": "gaming",
    "price": 2499,
    "mrp": 3499,
    "stock": 15,
    "image": "",
    "description": "Keyboard concept with tactile keys for desktop use."
  },
  {
    "name": "Gaming Headset",
    "brand": "SWM PlayTech",
    "category": "gaming",
    "price": 1899,
    "mrp": 2699,
    "stock": 18,
    "image": "",
    "description": "Over-ear headset for immersive desktop audio."
  },
  {
    "name": "Controller Grip Case",
    "brand": "SWM PlayTech",
    "category": "gaming",
    "price": 549,
    "mrp": 899,
    "stock": 24,
    "image": "",
    "description": "Protective carrying case for compatible game controllers."
  },
  {
    "name": "Desk Mouse Pad XL",
    "brand": "SWM PlayTech",
    "category": "gaming",
    "price": 699,
    "mrp": 999,
    "stock": 37,
    "image": "",
    "description": "Large desk mat for mouse and keyboard setups."
  },
  {
    "name": "Daily Planner 2027",
    "brand": "SWM Essentials",
    "category": "other",
    "price": 399,
    "mrp": 599,
    "stock": 29,
    "image": "",
    "description": "Undated-style daily planning pages for schedules and notes."
  },
  {
    "name": "Travel Toiletry Pouch",
    "brand": "SWM Essentials",
    "category": "other",
    "price": 549,
    "mrp": 849,
    "stock": 23,
    "image": "",
    "description": "Compact organizer pouch for travel essentials."
  },
  {
    "name": "Reusable Shopping Tote",
    "brand": "SWM Essentials",
    "category": "other",
    "price": 299,
    "mrp": 499,
    "stock": 41,
    "image": "",
    "description": "Lightweight tote bag for carrying everyday items."
  },
  {
    "name": "Aero Compact 5G Phone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 10999,
    "mrp": 13999,
    "stock": 15,
    "image": "",
    "description": "Compact 5G phone concept for everyday communication."
  },
  {
    "name": "Orbit Max 256GB Phone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 23999,
    "mrp": 28999,
    "stock": 8,
    "image": "",
    "description": "Sample smartphone listing with spacious built-in storage."
  },
  {
    "name": "City View Smartphone",
    "brand": "SWM Mobile",
    "category": "mobiles",
    "price": 14999,
    "mrp": 17999,
    "stock": 21,
    "image": "",
    "description": "Modern smartphone concept with a bright everyday display."
  },
  {
    "name": "Campus 14 Notebook",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 37999,
    "mrp": 45999,
    "stock": 12,
    "image": "",
    "description": "Portable notebook concept for students and remote learning."
  },
  {
    "name": "Developer 16 Laptop",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 72999,
    "mrp": 86999,
    "stock": 6,
    "image": "",
    "description": "Workstation-style laptop sample for coding and multitasking."
  },
  {
    "name": "Travel Light Ultrabook",
    "brand": "SWM Computing",
    "category": "laptops",
    "price": 55999,
    "mrp": 66999,
    "stock": 9,
    "image": "",
    "description": "Slim lightweight notebook concept for everyday portability."
  },
  {
    "name": "Portable SSD 512GB",
    "brand": "SWM Tech",
    "category": "electronics",
    "price": 3299,
    "mrp": 4499,
    "stock": 17,
    "image": "",
    "description": "External solid-state storage accessory for compatible computers."
  },
  {
    "name": "Noise-Isolating Headphones",
    "brand": "SWM Tech",
    "category": "electronics",
    "price": 2199,
    "mrp": 2999,
    "stock": 18,
    "image": "",
    "description": "Over-ear listening headphones for personal entertainment."
  },
  {
    "name": "Smart Desk Plug",
    "brand": "SWM Tech",
    "category": "electronics",
    "price": 999,
    "mrp": 1499,
    "stock": 25,
    "image": "",
    "description": "Sample connected power accessory for compatible home setups."
  },
  {
    "name": "Oversized Cotton Tee",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 799,
    "mrp": 1199,
    "stock": 35,
    "image": "",
    "description": "Relaxed cotton t-shirt for casual daily wear."
  },
  {
    "name": "Casual Linen Trousers",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 1699,
    "mrp": 2299,
    "stock": 21,
    "image": "",
    "description": "Comfortable linen-look trousers for everyday outfits."
  },
  {
    "name": "Denim Layer Jacket",
    "brand": "SWM Studio",
    "category": "fashion",
    "price": 2499,
    "mrp": 3499,
    "stock": 13,
    "image": "",
    "description": "Classic denim-style jacket for casual layering."
  },
  {
    "name": "Lightweight Slip-On Sandals",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 849,
    "mrp": 1299,
    "stock": 26,
    "image": "",
    "description": "Convenient casual sandals for daily errands."
  },
  {
    "name": "Urban Canvas Trainers",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 1599,
    "mrp": 2199,
    "stock": 24,
    "image": "",
    "description": "Versatile low-profile trainers for everyday use."
  },
  {
    "name": "Cushioned Sports Socks Pack",
    "brand": "SWM Steps",
    "category": "footwear",
    "price": 399,
    "mrp": 649,
    "stock": 48,
    "image": "",
    "description": "Pack of soft socks designed for everyday footwear comfort."
  },
  {
    "name": "Retro Digital Wristwatch",
    "brand": "SWM Time",
    "category": "watch",
    "price": 1199,
    "mrp": 1699,
    "stock": 18,
    "image": "",
    "description": "Digital wristwatch with a vintage-inspired look."
  },
  {
    "name": "Classic Leather Strap Watch",
    "brand": "SWM Time",
    "category": "watch",
    "price": 2199,
    "mrp": 2999,
    "stock": 14,
    "image": "",
    "description": "Analog watch concept with classic strap styling."
  },
  {
    "name": "Fitness Activity Watch",
    "brand": "SWM Time",
    "category": "watch",
    "price": 2699,
    "mrp": 3599,
    "stock": 11,
    "image": "",
    "description": "Sporty wristwatch concept for everyday activity viewing."
  },
  {
    "name": "Braided USB-C Cable",
    "brand": "SWM Gear",
    "category": "accessories",
    "price": 329,
    "mrp": 499,
    "stock": 44,
    "image": "",
    "description": "Braided charging cable for compatible USB-C devices."
  },
  {
    "name": "Travel Tech Organizer Pouch",
    "brand": "SWM Gear",
    "category": "accessories",
    "price": 899,
    "mrp": 1399,
    "stock": 29,
    "image": "",
    "description": "Compact zipped pouch for storing everyday tech accessories."
  },
  {
    "name": "Laptop Cooling Stand",
    "brand": "SWM Gear",
    "category": "accessories",
    "price": 1199,
    "mrp": 1799,
    "stock": 19,
    "image": "",
    "description": "Elevated laptop stand designed for desk organization."
  },
  {
    "name": "Stainless Lunch Box Set",
    "brand": "SWM Living",
    "category": "home",
    "price": 1099,
    "mrp": 1599,
    "stock": 22,
    "image": "",
    "description": "Reusable lunch containers for daily meal packing."
  },
  {
    "name": "Cozy Throw Blanket",
    "brand": "SWM Living",
    "category": "home",
    "price": 1499,
    "mrp": 2099,
    "stock": 16,
    "image": "",
    "description": "Soft decorative blanket for living spaces."
  },
  {
    "name": "Minimal Table Plant Pot",
    "brand": "SWM Living",
    "category": "home",
    "price": 499,
    "mrp": 799,
    "stock": 31,
    "image": "",
    "description": "Modern tabletop planter for home decor."
  },
  {
    "name": "Aloe Moisture Gel",
    "brand": "SWM Care",
    "category": "beauty",
    "price": 349,
    "mrp": 549,
    "stock": 33,
    "image": "",
    "description": "Lightweight cosmetic gel for everyday skincare routines."
  },
  {
    "name": "Daily Hair Conditioner",
    "brand": "SWM Care",
    "category": "beauty",
    "price": 399,
    "mrp": 599,
    "stock": 27,
    "image": "",
    "description": "Hair care conditioner for regular grooming."
  },
  {
    "name": "Gentle Face Moisturizer",
    "brand": "SWM Care",
    "category": "beauty",
    "price": 449,
    "mrp": 699,
    "stock": 30,
    "image": "",
    "description": "Basic facial moisturizer for a daily skincare routine."
  },
  {
    "name": "Data Structures Practice Guide",
    "brand": "SWM Reads",
    "category": "books",
    "price": 649,
    "mrp": 949,
    "stock": 24,
    "image": "",
    "description": "Beginner-friendly practice material for data structures."
  },
  {
    "name": "Modern CSS Handbook",
    "brand": "SWM Reads",
    "category": "books",
    "price": 599,
    "mrp": 899,
    "stock": 22,
    "image": "",
    "description": "Reference guide covering responsive layout and web styling."
  },
  {
    "name": "Creative Sketching Journal",
    "brand": "SWM Reads",
    "category": "books",
    "price": 379,
    "mrp": 599,
    "stock": 38,
    "image": "",
    "description": "Blank journal pages for sketches and creative ideas."
  },
  {
    "name": "Wooden Shape Puzzle",
    "brand": "SWM Play",
    "category": "toys",
    "price": 649,
    "mrp": 949,
    "stock": 29,
    "image": "",
    "description": "Shape matching puzzle set for recreational play."
  },
  {
    "name": "Memory Matching Cards",
    "brand": "SWM Play",
    "category": "toys",
    "price": 349,
    "mrp": 549,
    "stock": 35,
    "image": "",
    "description": "Matching cards for an easy tabletop memory game."
  },
  {
    "name": "Soft Training Ball",
    "brand": "SWM Active",
    "category": "sports",
    "price": 499,
    "mrp": 799,
    "stock": 22,
    "image": "",
    "description": "Lightweight ball for relaxed recreational sports."
  },
  {
    "name": "Yoga Stretching Strap",
    "brand": "SWM Active",
    "category": "sports",
    "price": 349,
    "mrp": 549,
    "stock": 32,
    "image": "",
    "description": "Stretching strap accessory for general flexibility routines."
  },
  {
    "name": "Mixed Trail Snack Pack",
    "brand": "SWM Pantry",
    "category": "grocery",
    "price": 429,
    "mrp": 629,
    "stock": 31,
    "image": "",
    "description": "Sample assortment of dried fruit and nuts for snacking."
  },
  {
    "name": "Millet Breakfast Porridge",
    "brand": "SWM Pantry",
    "category": "grocery",
    "price": 289,
    "mrp": 449,
    "stock": 38,
    "image": "",
    "description": "Sample breakfast porridge mix for convenient morning meals."
  },
  {
    "name": "RGB Desk Light Bar",
    "brand": "SWM PlayTech",
    "category": "gaming",
    "price": 1799,
    "mrp": 2499,
    "stock": 16,
    "image": "",
    "description": "Colorful ambient desk lighting for a gaming-style setup."
  },
  {
    "name": "Wired USB Game Controller",
    "brand": "SWM PlayTech",
    "category": "gaming",
    "price": 1999,
    "mrp": 2799,
    "stock": 20,
    "image": "",
    "description": "USB controller concept for compatible computer games."
  },
  {
    "name": "Travel Packing Cube Set",
    "brand": "SWM Essentials",
    "category": "other",
    "price": 1099,
    "mrp": 1599,
    "stock": 25,
    "image": "",
    "description": "Organizing cubes for suitcase packing and travel."
  },
  {
    "name": "Reusable Writing Notebook Set",
    "brand": "SWM Essentials",
    "category": "other",
    "price": 499,
    "mrp": 749,
    "stock": 33,
    "image": "",
    "description": "Set of notebooks for schoolwork and everyday notes."
  }
,
  {
    "name": "Compact 5G Phone 128GB",
    "brand": "SWM Select",
    "category": "mobiles",
    "price": 13999,
    "mrp": 16239,
    "stock": 0,
    "image": "",
    "description": "Illustrative ShopWithMe mobiles catalog item: Compact 5G Phone 128GB. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Long-Battery Phone 256GB",
    "brand": "SWM Select",
    "category": "mobiles",
    "price": 17499,
    "mrp": 20299,
    "stock": 19,
    "image": "",
    "description": "Illustrative ShopWithMe mobiles catalog item: Long-Battery Phone 256GB. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Student Smartphone 128GB",
    "brand": "SWM Select",
    "category": "mobiles",
    "price": 10999,
    "mrp": 12759,
    "stock": 32,
    "image": "",
    "description": "Illustrative ShopWithMe mobiles catalog item: Student Smartphone 128GB. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Camera Focus Phone 256GB",
    "brand": "SWM Select",
    "category": "mobiles",
    "price": 22999,
    "mrp": 26679,
    "stock": 45,
    "image": "",
    "description": "Illustrative ShopWithMe mobiles catalog item: Camera Focus Phone 256GB. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Budget 4G Phone 64GB",
    "brand": "SWM Select",
    "category": "mobiles",
    "price": 6999,
    "mrp": 8119,
    "stock": 58,
    "image": "",
    "description": "Illustrative ShopWithMe mobiles catalog item: Budget 4G Phone 64GB. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Dual SIM 5G Phone 128GB",
    "brand": "SWM Select",
    "category": "mobiles",
    "price": 15999,
    "mrp": 18559,
    "stock": 10,
    "image": "",
    "description": "Illustrative ShopWithMe mobiles catalog item: Dual SIM 5G Phone 128GB. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Easy-Use Smartphone 64GB",
    "brand": "SWM Select",
    "category": "mobiles",
    "price": 8499,
    "mrp": 9859,
    "stock": 23,
    "image": "",
    "description": "Illustrative ShopWithMe mobiles catalog item: Easy-Use Smartphone 64GB. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Pro Display 5G Phone",
    "brand": "SWM Select",
    "category": "mobiles",
    "price": 25999,
    "mrp": 30159,
    "stock": 36,
    "image": "",
    "description": "Illustrative ShopWithMe mobiles catalog item: Pro Display 5G Phone. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Everyday Laptop 14-inch",
    "brand": "SWM Select",
    "category": "laptops",
    "price": 38999,
    "mrp": 45239,
    "stock": 49,
    "image": "",
    "description": "Illustrative ShopWithMe laptops catalog item: Everyday Laptop 14-inch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Student Notebook 15-inch",
    "brand": "SWM Select",
    "category": "laptops",
    "price": 34999,
    "mrp": 40599,
    "stock": 62,
    "image": "",
    "description": "Illustrative ShopWithMe laptops catalog item: Student Notebook 15-inch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Creator Notebook 16-inch",
    "brand": "SWM Select",
    "category": "laptops",
    "price": 68999,
    "mrp": 80039,
    "stock": 14,
    "image": "",
    "description": "Illustrative ShopWithMe laptops catalog item: Creator Notebook 16-inch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Lightweight Ultrabook 13-inch",
    "brand": "SWM Select",
    "category": "laptops",
    "price": 57999,
    "mrp": 67279,
    "stock": 27,
    "image": "",
    "description": "Illustrative ShopWithMe laptops catalog item: Lightweight Ultrabook 13-inch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Office Laptop 8GB RAM",
    "brand": "SWM Select",
    "category": "laptops",
    "price": 31999,
    "mrp": 37119,
    "stock": 40,
    "image": "",
    "description": "Illustrative ShopWithMe laptops catalog item: Office Laptop 8GB RAM. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Study Laptop 512GB SSD",
    "brand": "SWM Select",
    "category": "laptops",
    "price": 42999,
    "mrp": 49879,
    "stock": 53,
    "image": "",
    "description": "Illustrative ShopWithMe laptops catalog item: Study Laptop 512GB SSD. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Portable Chromebook Style Laptop",
    "brand": "SWM Select",
    "category": "laptops",
    "price": 28999,
    "mrp": 33639,
    "stock": 66,
    "image": "",
    "description": "Illustrative ShopWithMe laptops catalog item: Portable Chromebook Style Laptop. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Gaming Notebook 16GB RAM",
    "brand": "SWM Select",
    "category": "laptops",
    "price": 79999,
    "mrp": 92799,
    "stock": 18,
    "image": "",
    "description": "Illustrative ShopWithMe laptops catalog item: Gaming Notebook 16GB RAM. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "USB-C 6-Port Hub",
    "brand": "SWM Select",
    "category": "electronics",
    "price": 1799,
    "mrp": 2087,
    "stock": 31,
    "image": "",
    "description": "Illustrative ShopWithMe electronics catalog item: USB-C 6-Port Hub. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Compact Bluetooth Speaker",
    "brand": "SWM Select",
    "category": "electronics",
    "price": 2499,
    "mrp": 2899,
    "stock": 44,
    "image": "",
    "description": "Illustrative ShopWithMe electronics catalog item: Compact Bluetooth Speaker. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "1080p USB Webcam",
    "brand": "SWM Select",
    "category": "electronics",
    "price": 2199,
    "mrp": 2551,
    "stock": 57,
    "image": "",
    "description": "Illustrative ShopWithMe electronics catalog item: 1080p USB Webcam. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Desk Wireless Charger",
    "brand": "SWM Select",
    "category": "electronics",
    "price": 1499,
    "mrp": 1739,
    "stock": 0,
    "image": "",
    "description": "Illustrative ShopWithMe electronics catalog item: Desk Wireless Charger. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Mechanical Keyboard 87 Keys",
    "brand": "SWM Select",
    "category": "electronics",
    "price": 2999,
    "mrp": 3479,
    "stock": 22,
    "image": "",
    "description": "Illustrative ShopWithMe electronics catalog item: Mechanical Keyboard 87 Keys. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Noise-Isolating Wired Earphones",
    "brand": "SWM Select",
    "category": "electronics",
    "price": 699,
    "mrp": 811,
    "stock": 35,
    "image": "",
    "description": "Illustrative ShopWithMe electronics catalog item: Noise-Isolating Wired Earphones. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "LED Desk Monitor Light",
    "brand": "SWM Select",
    "category": "electronics",
    "price": 1899,
    "mrp": 2203,
    "stock": 48,
    "image": "",
    "description": "Illustrative ShopWithMe electronics catalog item: LED Desk Monitor Light. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Portable Power Bank 10000mAh",
    "brand": "SWM Select",
    "category": "electronics",
    "price": 1699,
    "mrp": 1971,
    "stock": 61,
    "image": "",
    "description": "Illustrative ShopWithMe electronics catalog item: Portable Power Bank 10000mAh. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Cotton Oversized T-Shirt",
    "brand": "SWM Select",
    "category": "fashion",
    "price": 799,
    "mrp": 927,
    "stock": 13,
    "image": "",
    "description": "Illustrative ShopWithMe fashion catalog item: Cotton Oversized T-Shirt. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Casual Denim Jacket",
    "brand": "SWM Select",
    "category": "fashion",
    "price": 2199,
    "mrp": 2551,
    "stock": 26,
    "image": "",
    "description": "Illustrative ShopWithMe fashion catalog item: Casual Denim Jacket. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Classic Polo Shirt",
    "brand": "SWM Select",
    "category": "fashion",
    "price": 999,
    "mrp": 1159,
    "stock": 39,
    "image": "",
    "description": "Illustrative ShopWithMe fashion catalog item: Classic Polo Shirt. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Relaxed Fit Joggers",
    "brand": "SWM Select",
    "category": "fashion",
    "price": 1299,
    "mrp": 1507,
    "stock": 52,
    "image": "",
    "description": "Illustrative ShopWithMe fashion catalog item: Relaxed Fit Joggers. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Unisex Hooded Sweatshirt",
    "brand": "SWM Select",
    "category": "fashion",
    "price": 1799,
    "mrp": 2087,
    "stock": 65,
    "image": "",
    "description": "Illustrative ShopWithMe fashion catalog item: Unisex Hooded Sweatshirt. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Linen Blend Shirt",
    "brand": "SWM Select",
    "category": "fashion",
    "price": 1499,
    "mrp": 1739,
    "stock": 17,
    "image": "",
    "description": "Illustrative ShopWithMe fashion catalog item: Linen Blend Shirt. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Printed Cotton Kurta",
    "brand": "SWM Select",
    "category": "fashion",
    "price": 1199,
    "mrp": 1391,
    "stock": 30,
    "image": "",
    "description": "Illustrative ShopWithMe fashion catalog item: Printed Cotton Kurta. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Everyday Cotton Socks Pack",
    "brand": "SWM Select",
    "category": "fashion",
    "price": 449,
    "mrp": 529,
    "stock": 43,
    "image": "",
    "description": "Illustrative ShopWithMe fashion catalog item: Everyday Cotton Socks Pack. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Everyday Canvas Sneakers",
    "brand": "SWM Select",
    "category": "footwear",
    "price": 1799,
    "mrp": 2087,
    "stock": 56,
    "image": "",
    "description": "Illustrative ShopWithMe footwear catalog item: Everyday Canvas Sneakers. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Lightweight Walking Shoes",
    "brand": "SWM Select",
    "category": "footwear",
    "price": 1999,
    "mrp": 2319,
    "stock": 8,
    "image": "",
    "description": "Illustrative ShopWithMe footwear catalog item: Lightweight Walking Shoes. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Soft Strap Sandals",
    "brand": "SWM Select",
    "category": "footwear",
    "price": 799,
    "mrp": 927,
    "stock": 21,
    "image": "",
    "description": "Illustrative ShopWithMe footwear catalog item: Soft Strap Sandals. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Casual Slip-On Shoes",
    "brand": "SWM Select",
    "category": "footwear",
    "price": 1399,
    "mrp": 1623,
    "stock": 34,
    "image": "",
    "description": "Illustrative ShopWithMe footwear catalog item: Casual Slip-On Shoes. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Comfort Home Slippers",
    "brand": "SWM Select",
    "category": "footwear",
    "price": 499,
    "mrp": 579,
    "stock": 47,
    "image": "",
    "description": "Illustrative ShopWithMe footwear catalog item: Comfort Home Slippers. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Running Trainer Shoes",
    "brand": "SWM Select",
    "category": "footwear",
    "price": 2799,
    "mrp": 3247,
    "stock": 60,
    "image": "",
    "description": "Illustrative ShopWithMe footwear catalog item: Running Trainer Shoes. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Kids Easy-Closure Sneakers",
    "brand": "SWM Select",
    "category": "footwear",
    "price": 1599,
    "mrp": 1855,
    "stock": 0,
    "image": "",
    "description": "Illustrative ShopWithMe footwear catalog item: Kids Easy-Closure Sneakers. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Daily Use Sports Sandals",
    "brand": "SWM Select",
    "category": "footwear",
    "price": 1199,
    "mrp": 1391,
    "stock": 25,
    "image": "",
    "description": "Illustrative ShopWithMe footwear catalog item: Daily Use Sports Sandals. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Minimal Analog Watch",
    "brand": "SWM Select",
    "category": "watch",
    "price": 1599,
    "mrp": 1855,
    "stock": 38,
    "image": "",
    "description": "Illustrative ShopWithMe watch catalog item: Minimal Analog Watch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Digital Sports Watch",
    "brand": "SWM Select",
    "category": "watch",
    "price": 1299,
    "mrp": 1507,
    "stock": 51,
    "image": "",
    "description": "Illustrative ShopWithMe watch catalog item: Digital Sports Watch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Smart Fitness Band",
    "brand": "SWM Select",
    "category": "watch",
    "price": 2299,
    "mrp": 2667,
    "stock": 64,
    "image": "",
    "description": "Illustrative ShopWithMe watch catalog item: Smart Fitness Band. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Classic Leather Strap Watch",
    "brand": "SWM Select",
    "category": "watch",
    "price": 1999,
    "mrp": 2319,
    "stock": 16,
    "image": "",
    "description": "Illustrative ShopWithMe watch catalog item: Classic Leather Strap Watch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Square Dial Casual Watch",
    "brand": "SWM Select",
    "category": "watch",
    "price": 1799,
    "mrp": 2087,
    "stock": 29,
    "image": "",
    "description": "Illustrative ShopWithMe watch catalog item: Square Dial Casual Watch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Kids Digital Watch",
    "brand": "SWM Select",
    "category": "watch",
    "price": 999,
    "mrp": 1159,
    "stock": 42,
    "image": "",
    "description": "Illustrative ShopWithMe watch catalog item: Kids Digital Watch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Stainless Steel Analog Watch",
    "brand": "SWM Select",
    "category": "watch",
    "price": 2999,
    "mrp": 3479,
    "stock": 55,
    "image": "",
    "description": "Illustrative ShopWithMe watch catalog item: Stainless Steel Analog Watch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Everyday Silicone Watch",
    "brand": "SWM Select",
    "category": "watch",
    "price": 899,
    "mrp": 1043,
    "stock": 7,
    "image": "",
    "description": "Illustrative ShopWithMe watch catalog item: Everyday Silicone Watch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Canvas Daypack 20L",
    "brand": "SWM Select",
    "category": "accessories",
    "price": 1199,
    "mrp": 1391,
    "stock": 20,
    "image": "",
    "description": "Illustrative ShopWithMe accessories catalog item: Canvas Daypack 20L. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Laptop Sleeve 15-inch",
    "brand": "SWM Select",
    "category": "accessories",
    "price": 699,
    "mrp": 811,
    "stock": 33,
    "image": "",
    "description": "Illustrative ShopWithMe accessories catalog item: Laptop Sleeve 15-inch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "USB-C Fast Charge Cable",
    "brand": "SWM Select",
    "category": "accessories",
    "price": 349,
    "mrp": 429,
    "stock": 46,
    "image": "",
    "description": "Illustrative ShopWithMe accessories catalog item: USB-C Fast Charge Cable. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Travel Organizer Pouch",
    "brand": "SWM Select",
    "category": "accessories",
    "price": 499,
    "mrp": 579,
    "stock": 59,
    "image": "",
    "description": "Illustrative ShopWithMe accessories catalog item: Travel Organizer Pouch. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Compact Laptop Stand",
    "brand": "SWM Select",
    "category": "accessories",
    "price": 899,
    "mrp": 1043,
    "stock": 11,
    "image": "",
    "description": "Illustrative ShopWithMe accessories catalog item: Compact Laptop Stand. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Wireless Mouse",
    "brand": "SWM Select",
    "category": "accessories",
    "price": 599,
    "mrp": 695,
    "stock": 24,
    "image": "",
    "description": "Illustrative ShopWithMe accessories catalog item: Wireless Mouse. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Phone Grip and Stand",
    "brand": "SWM Select",
    "category": "accessories",
    "price": 299,
    "mrp": 379,
    "stock": 37,
    "image": "",
    "description": "Illustrative ShopWithMe accessories catalog item: Phone Grip and Stand. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Padded Tablet Case",
    "brand": "SWM Select",
    "category": "accessories",
    "price": 799,
    "mrp": 927,
    "stock": 50,
    "image": "",
    "description": "Illustrative ShopWithMe accessories catalog item: Padded Tablet Case. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Ceramic Coffee Mug Set",
    "brand": "SWM Select",
    "category": "home",
    "price": 799,
    "mrp": 927,
    "stock": 63,
    "image": "",
    "description": "Illustrative ShopWithMe home catalog item: Ceramic Coffee Mug Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Foldable Storage Basket",
    "brand": "SWM Select",
    "category": "home",
    "price": 649,
    "mrp": 753,
    "stock": 0,
    "image": "",
    "description": "Illustrative ShopWithMe home catalog item: Foldable Storage Basket. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Bedside Reading Lamp",
    "brand": "SWM Select",
    "category": "home",
    "price": 1499,
    "mrp": 1739,
    "stock": 28,
    "image": "",
    "description": "Illustrative ShopWithMe home catalog item: Bedside Reading Lamp. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Cotton Cushion Covers Pair",
    "brand": "SWM Select",
    "category": "home",
    "price": 599,
    "mrp": 695,
    "stock": 41,
    "image": "",
    "description": "Illustrative ShopWithMe home catalog item: Cotton Cushion Covers Pair. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Desk Plant Pot Set",
    "brand": "SWM Select",
    "category": "home",
    "price": 449,
    "mrp": 529,
    "stock": 54,
    "image": "",
    "description": "Illustrative ShopWithMe home catalog item: Desk Plant Pot Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Kitchen Storage Container Set",
    "brand": "SWM Select",
    "category": "home",
    "price": 1199,
    "mrp": 1391,
    "stock": 6,
    "image": "",
    "description": "Illustrative ShopWithMe home catalog item: Kitchen Storage Container Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Soft Cotton Bed Sheet",
    "brand": "SWM Select",
    "category": "home",
    "price": 1699,
    "mrp": 1971,
    "stock": 19,
    "image": "",
    "description": "Illustrative ShopWithMe home catalog item: Soft Cotton Bed Sheet. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Wall-Mounted Key Organizer",
    "brand": "SWM Select",
    "category": "home",
    "price": 549,
    "mrp": 637,
    "stock": 32,
    "image": "",
    "description": "Illustrative ShopWithMe home catalog item: Wall-Mounted Key Organizer. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Gentle Face Cleanser",
    "brand": "SWM Select",
    "category": "beauty",
    "price": 399,
    "mrp": 479,
    "stock": 45,
    "image": "",
    "description": "Illustrative ShopWithMe beauty catalog item: Gentle Face Cleanser. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Moisturizing Body Lotion",
    "brand": "SWM Select",
    "category": "beauty",
    "price": 499,
    "mrp": 579,
    "stock": 58,
    "image": "",
    "description": "Illustrative ShopWithMe beauty catalog item: Moisturizing Body Lotion. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Everyday Sunscreen Lotion",
    "brand": "SWM Select",
    "category": "beauty",
    "price": 599,
    "mrp": 695,
    "stock": 10,
    "image": "",
    "description": "Illustrative ShopWithMe beauty catalog item: Everyday Sunscreen Lotion. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Lip Care Balm Set",
    "brand": "SWM Select",
    "category": "beauty",
    "price": 299,
    "mrp": 379,
    "stock": 23,
    "image": "",
    "description": "Illustrative ShopWithMe beauty catalog item: Lip Care Balm Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Soft Hair Comb Kit",
    "brand": "SWM Select",
    "category": "beauty",
    "price": 249,
    "mrp": 329,
    "stock": 36,
    "image": "",
    "description": "Illustrative ShopWithMe beauty catalog item: Soft Hair Comb Kit. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Mild Hand Wash Refill",
    "brand": "SWM Select",
    "category": "beauty",
    "price": 299,
    "mrp": 379,
    "stock": 49,
    "image": "",
    "description": "Illustrative ShopWithMe beauty catalog item: Mild Hand Wash Refill. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Cotton Makeup Remover Pads",
    "brand": "SWM Select",
    "category": "beauty",
    "price": 199,
    "mrp": 279,
    "stock": 62,
    "image": "",
    "description": "Illustrative ShopWithMe beauty catalog item: Cotton Makeup Remover Pads. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Hydrating Face Mist",
    "brand": "SWM Select",
    "category": "beauty",
    "price": 399,
    "mrp": 479,
    "stock": 14,
    "image": "",
    "description": "Illustrative ShopWithMe beauty catalog item: Hydrating Face Mist. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Beginner Java Programming Guide",
    "brand": "SWM Select",
    "category": "books",
    "price": 699,
    "mrp": 811,
    "stock": 27,
    "image": "",
    "description": "Illustrative ShopWithMe books catalog item: Beginner Java Programming Guide. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Web Development Practice Book",
    "brand": "SWM Select",
    "category": "books",
    "price": 599,
    "mrp": 695,
    "stock": 40,
    "image": "",
    "description": "Illustrative ShopWithMe books catalog item: Web Development Practice Book. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Creative Writing Workbook",
    "brand": "SWM Select",
    "category": "books",
    "price": 449,
    "mrp": 529,
    "stock": 53,
    "image": "",
    "description": "Illustrative ShopWithMe books catalog item: Creative Writing Workbook. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Weekly Study Planner",
    "brand": "SWM Select",
    "category": "books",
    "price": 299,
    "mrp": 379,
    "stock": 66,
    "image": "",
    "description": "Illustrative ShopWithMe books catalog item: Weekly Study Planner. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Math Practice Notebook Set",
    "brand": "SWM Select",
    "category": "books",
    "price": 349,
    "mrp": 429,
    "stock": 0,
    "image": "",
    "description": "Illustrative ShopWithMe books catalog item: Math Practice Notebook Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "World Geography Atlas",
    "brand": "SWM Select",
    "category": "books",
    "price": 699,
    "mrp": 811,
    "stock": 31,
    "image": "",
    "description": "Illustrative ShopWithMe books catalog item: World Geography Atlas. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "English Vocabulary Builder",
    "brand": "SWM Select",
    "category": "books",
    "price": 399,
    "mrp": 479,
    "stock": 44,
    "image": "",
    "description": "Illustrative ShopWithMe books catalog item: English Vocabulary Builder. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Algorithms Study Companion",
    "brand": "SWM Select",
    "category": "books",
    "price": 799,
    "mrp": 927,
    "stock": 57,
    "image": "",
    "description": "Illustrative ShopWithMe books catalog item: Algorithms Study Companion. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Wooden Shape Puzzle",
    "brand": "SWM Select",
    "category": "toys",
    "price": 699,
    "mrp": 811,
    "stock": 9,
    "image": "",
    "description": "Illustrative ShopWithMe toys catalog item: Wooden Shape Puzzle. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Colorful Building Blocks Set",
    "brand": "SWM Select",
    "category": "toys",
    "price": 1199,
    "mrp": 1391,
    "stock": 22,
    "image": "",
    "description": "Illustrative ShopWithMe toys catalog item: Colorful Building Blocks Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Mini Science Exploration Kit",
    "brand": "SWM Select",
    "category": "toys",
    "price": 899,
    "mrp": 1043,
    "stock": 35,
    "image": "",
    "description": "Illustrative ShopWithMe toys catalog item: Mini Science Exploration Kit. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Soft Plush Teddy",
    "brand": "SWM Select",
    "category": "toys",
    "price": 999,
    "mrp": 1159,
    "stock": 48,
    "image": "",
    "description": "Illustrative ShopWithMe toys catalog item: Soft Plush Teddy. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Magnetic Drawing Board",
    "brand": "SWM Select",
    "category": "toys",
    "price": 649,
    "mrp": 753,
    "stock": 61,
    "image": "",
    "description": "Illustrative ShopWithMe toys catalog item: Magnetic Drawing Board. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Memory Matching Cards",
    "brand": "SWM Select",
    "category": "toys",
    "price": 399,
    "mrp": 479,
    "stock": 13,
    "image": "",
    "description": "Illustrative ShopWithMe toys catalog item: Memory Matching Cards. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Toy Construction Vehicle Set",
    "brand": "SWM Select",
    "category": "toys",
    "price": 799,
    "mrp": 927,
    "stock": 26,
    "image": "",
    "description": "Illustrative ShopWithMe toys catalog item: Toy Construction Vehicle Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Art and Craft Activity Box",
    "brand": "SWM Select",
    "category": "toys",
    "price": 699,
    "mrp": 811,
    "stock": 39,
    "image": "",
    "description": "Illustrative ShopWithMe toys catalog item: Art and Craft Activity Box. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Non-Slip Yoga Mat",
    "brand": "SWM Select",
    "category": "sports",
    "price": 899,
    "mrp": 1043,
    "stock": 52,
    "image": "",
    "description": "Illustrative ShopWithMe sports catalog item: Non-Slip Yoga Mat. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Foam Exercise Roller",
    "brand": "SWM Select",
    "category": "sports",
    "price": 799,
    "mrp": 927,
    "stock": 65,
    "image": "",
    "description": "Illustrative ShopWithMe sports catalog item: Foam Exercise Roller. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Training Football Size 5",
    "brand": "SWM Select",
    "category": "sports",
    "price": 1099,
    "mrp": 1275,
    "stock": 17,
    "image": "",
    "description": "Illustrative ShopWithMe sports catalog item: Training Football Size 5. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Badminton Shuttle Pack",
    "brand": "SWM Select",
    "category": "sports",
    "price": 499,
    "mrp": 579,
    "stock": 30,
    "image": "",
    "description": "Illustrative ShopWithMe sports catalog item: Badminton Shuttle Pack. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Lightweight Skipping Rope",
    "brand": "SWM Select",
    "category": "sports",
    "price": 349,
    "mrp": 429,
    "stock": 43,
    "image": "",
    "description": "Illustrative ShopWithMe sports catalog item: Lightweight Skipping Rope. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Sports Water Bottle",
    "brand": "SWM Select",
    "category": "sports",
    "price": 449,
    "mrp": 529,
    "stock": 56,
    "image": "",
    "description": "Illustrative ShopWithMe sports catalog item: Sports Water Bottle. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Resistance Band Set Light",
    "brand": "SWM Select",
    "category": "sports",
    "price": 799,
    "mrp": 927,
    "stock": 8,
    "image": "",
    "description": "Illustrative ShopWithMe sports catalog item: Resistance Band Set Light. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Fitness Towel Pack",
    "brand": "SWM Select",
    "category": "sports",
    "price": 399,
    "mrp": 479,
    "stock": 0,
    "image": "",
    "description": "Illustrative ShopWithMe sports catalog item: Fitness Towel Pack. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Premium Brown Rice 1kg",
    "brand": "SWM Select",
    "category": "grocery",
    "price": 199,
    "mrp": 279,
    "stock": 34,
    "image": "",
    "description": "Illustrative ShopWithMe grocery catalog item: Premium Brown Rice 1kg. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Wholegrain Rolled Oats 500g",
    "brand": "SWM Select",
    "category": "grocery",
    "price": 189,
    "mrp": 269,
    "stock": 47,
    "image": "",
    "description": "Illustrative ShopWithMe grocery catalog item: Wholegrain Rolled Oats 500g. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Roasted Chickpea Snack 250g",
    "brand": "SWM Select",
    "category": "grocery",
    "price": 149,
    "mrp": 229,
    "stock": 60,
    "image": "",
    "description": "Illustrative ShopWithMe grocery catalog item: Roasted Chickpea Snack 250g. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Pure Ground Turmeric 200g",
    "brand": "SWM Select",
    "category": "grocery",
    "price": 129,
    "mrp": 209,
    "stock": 12,
    "image": "",
    "description": "Illustrative ShopWithMe grocery catalog item: Pure Ground Turmeric 200g. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Multigrain Flour 1kg",
    "brand": "SWM Select",
    "category": "grocery",
    "price": 179,
    "mrp": 259,
    "stock": 25,
    "image": "",
    "description": "Illustrative ShopWithMe grocery catalog item: Multigrain Flour 1kg. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Organic Lentils 500g",
    "brand": "SWM Select",
    "category": "grocery",
    "price": 169,
    "mrp": 249,
    "stock": 38,
    "image": "",
    "description": "Illustrative ShopWithMe grocery catalog item: Organic Lentils 500g. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Dry Fruit Mix 200g",
    "brand": "SWM Select",
    "category": "grocery",
    "price": 349,
    "mrp": 429,
    "stock": 51,
    "image": "",
    "description": "Illustrative ShopWithMe grocery catalog item: Dry Fruit Mix 200g. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Masala Tea Spice Mix 100g",
    "brand": "SWM Select",
    "category": "grocery",
    "price": 119,
    "mrp": 199,
    "stock": 64,
    "image": "",
    "description": "Illustrative ShopWithMe grocery catalog item: Masala Tea Spice Mix 100g. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Wireless Game Controller",
    "brand": "SWM Select",
    "category": "gaming",
    "price": 2199,
    "mrp": 2551,
    "stock": 16,
    "image": "",
    "description": "Illustrative ShopWithMe gaming catalog item: Wireless Game Controller. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Gaming Mouse Pad XL",
    "brand": "SWM Select",
    "category": "gaming",
    "price": 799,
    "mrp": 927,
    "stock": 29,
    "image": "",
    "description": "Illustrative ShopWithMe gaming catalog item: Gaming Mouse Pad XL. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Adjustable Gaming Desk Stand",
    "brand": "SWM Select",
    "category": "gaming",
    "price": 1499,
    "mrp": 1739,
    "stock": 42,
    "image": "",
    "description": "Illustrative ShopWithMe gaming catalog item: Adjustable Gaming Desk Stand. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "RGB Desk Light Strip",
    "brand": "SWM Select",
    "category": "gaming",
    "price": 999,
    "mrp": 1159,
    "stock": 55,
    "image": "",
    "description": "Illustrative ShopWithMe gaming catalog item: RGB Desk Light Strip. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Console Controller Grip Set",
    "brand": "SWM Select",
    "category": "gaming",
    "price": 599,
    "mrp": 695,
    "stock": 7,
    "image": "",
    "description": "Illustrative ShopWithMe gaming catalog item: Console Controller Grip Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Padded Gaming Headset",
    "brand": "SWM Select",
    "category": "gaming",
    "price": 2599,
    "mrp": 3015,
    "stock": 20,
    "image": "",
    "description": "Illustrative ShopWithMe gaming catalog item: Padded Gaming Headset. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Gaming Keyboard Wrist Rest",
    "brand": "SWM Select",
    "category": "gaming",
    "price": 499,
    "mrp": 579,
    "stock": 33,
    "image": "",
    "description": "Illustrative ShopWithMe gaming catalog item: Gaming Keyboard Wrist Rest. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Controller Charging Dock",
    "brand": "SWM Select",
    "category": "gaming",
    "price": 1599,
    "mrp": 1855,
    "stock": 46,
    "image": "",
    "description": "Illustrative ShopWithMe gaming catalog item: Controller Charging Dock. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Foldable Travel Umbrella",
    "brand": "SWM Select",
    "category": "other",
    "price": 699,
    "mrp": 811,
    "stock": 59,
    "image": "",
    "description": "Illustrative ShopWithMe other catalog item: Foldable Travel Umbrella. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Reusable Steel Water Bottle",
    "brand": "SWM Select",
    "category": "other",
    "price": 599,
    "mrp": 695,
    "stock": 11,
    "image": "",
    "description": "Illustrative ShopWithMe other catalog item: Reusable Steel Water Bottle. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Document File Organizer",
    "brand": "SWM Select",
    "category": "other",
    "price": 449,
    "mrp": 529,
    "stock": 0,
    "image": "",
    "description": "Illustrative ShopWithMe other catalog item: Document File Organizer. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Travel Neck Pillow",
    "brand": "SWM Select",
    "category": "other",
    "price": 799,
    "mrp": 927,
    "stock": 37,
    "image": "",
    "description": "Illustrative ShopWithMe other catalog item: Travel Neck Pillow. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Reusable Lunch Box Set",
    "brand": "SWM Select",
    "category": "other",
    "price": 649,
    "mrp": 753,
    "stock": 50,
    "image": "",
    "description": "Illustrative ShopWithMe other catalog item: Reusable Lunch Box Set. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Digital Kitchen Timer",
    "brand": "SWM Select",
    "category": "other",
    "price": 499,
    "mrp": 579,
    "stock": 63,
    "image": "",
    "description": "Illustrative ShopWithMe other catalog item: Digital Kitchen Timer. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Foldable Shopping Basket",
    "brand": "SWM Select",
    "category": "other",
    "price": 899,
    "mrp": 1043,
    "stock": 15,
    "image": "",
    "description": "Illustrative ShopWithMe other catalog item: Foldable Shopping Basket. Price and available quantity are sample store values, not a verified retail offer."
  },
  {
    "name": "Desk Calendar Stand",
    "brand": "SWM Select",
    "category": "other",
    "price": 349,
    "mrp": 429,
    "stock": 28,
    "image": "",
    "description": "Illustrative ShopWithMe other catalog item: Desk Calendar Stand. Price and available quantity are sample store values, not a verified retail offer."
  }
];
module.exports = Object.freeze(products.map(item => Object.freeze(item)));
