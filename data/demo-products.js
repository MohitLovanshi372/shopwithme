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
  }
];
module.exports = Object.freeze(products.map(item => Object.freeze(item)));
