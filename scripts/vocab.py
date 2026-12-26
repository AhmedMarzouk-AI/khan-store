"""Catalogue vocabulary: departments, subcategories, nouns, and the object each noun is.

Each noun line: noun | object | base price in EGP
The object names match the photo library in data/photos-src.json, so every product
shows a photograph of the thing it actually is.
"""

DEPARTMENTS = """
electronics | Electronics | Audio, wearables, cameras and smart home
audio | Wireless Earbuds | earbuds | 1400
audio | Over-Ear Headphones | headphones | 2600
audio | Portable Speaker | speaker | 1900
audio | Soundbar | speaker | 4200
audio | Studio Monitors | speaker | 6500
audio | Wired Earphones | earbuds | 450
wearables | Smartwatch | watch | 3800
wearables | Fitness Band | watch | 1200
wearables | Smart Ring | watch | 7200
cameras | Mirrorless Camera | camera | 34000
cameras | Action Camera | camera | 11500
cameras | Webcam | webcam | 1600
cameras | Instant Camera | camera | 5200
smart-home | Smart Bulb | lamp | 380
smart-home | Smart Plug | charger | 320
smart-home | Video Doorbell | camera | 2900
smart-home | Smart Speaker | speaker | 2400
smart-home | Security Camera | camera | 1900
smart-home | Smart Lock | electronics | 4600
computers | Laptop | laptop | 32000
computers | Gaming Laptop | laptop | 58000
computers | Ultrabook | laptop | 44000
computers | Chromebook | laptop | 16000
monitors | 27-inch Monitor | monitor | 9500
monitors | Ultrawide Monitor | monitor | 18000
monitors | Portable Monitor | monitor | 6800
peripherals | Mechanical Keyboard | keyboard | 2400
peripherals | Wireless Mouse | electronics | 900
peripherals | Trackball Mouse | electronics | 1500
peripherals | Desk Mat | mat | 420
storage | Portable SSD | electronics | 3400
storage | External Hard Drive | electronics | 2100
storage | USB Flash Drive | electronics | 350
storage | Memory Card | electronics | 620
mobiles | Smartphone | phone | 14000
mobiles | Rugged Phone | phone | 21000
mobiles | Feature Phone | phone | 1200
cases | Rugged Phone Case | phone | 450
cases | Silicone Phone Case | phone | 220
cases | Wallet Phone Case | phone | 380
power | Power Bank | charger | 900
power | 65 W GaN Charger | charger | 750
power | Wireless Charger | charger | 620
power | Car Charger | charger | 280
cables | USB-C Cable | cable | 180
cables | Lightning Cable | cable | 220
cables | HDMI 2.1 Cable | cable | 340
cables | Cable Organiser Set | cable | 260
home | Accent Chair | chair | 6200
home | Office Chair | chair | 7400
home | Bar Stool | chair | 2100
home | Bean Bag | chair | 1400
tables | Side Table | table | 1900
tables | Coffee Table | table | 4600
tables | Study Desk | table | 5400
tables | Bedside Table | table | 1600
storage | Bookshelf | shelf | 3400
storage | Shoe Rack | shelf | 1100
storage | Storage Basket | basket | 380
storage | Wardrobe Organiser | basket | 520
storage | Under-Bed Box | box | 340
bedroom | Bed Frame | bed | 8900
bedroom | Duvet Set | bedding | 1800
bedroom | Sheet Set | bedding | 950
bedroom | Pillow Pair | bedding | 620
bedroom | Throw Blanket | bedding | 740
decor | Wall Mirror | mirror | 2400
decor | Ceramic Vase | vase | 520
decor | Picture Frame | frame | 340
decor | Wall Clock | clock | 680
decor | Candle Holder | vase | 280
kitchen | Frying Pan | pan | 780
kitchen | Saucepan | pan | 690
kitchen | Dutch Oven | pot | 2400
kitchen | Wok | pan | 850
kitchen | Griddle Pan | pan | 1200
kitchen | Loaf Tin | tin | 220
bakeware | Cake Pan | pan | 260
bakeware | Baking Mat | mat | 180
bakeware | Cooling Rack | shelf | 240
bakeware | Mixing Bowl Set | bowl | 450
appliances | Blender | blender | 1900
appliances | Air Fryer | pot | 4200
appliances | Electric Kettle | kettle | 950
appliances | Toaster | toaster | 1100
appliances | Hand Mixer | blender | 1250
appliances | Stand Mixer | blender | 7800
tableware | Dinner Plate Set | plate | 680
tableware | Mug Set | mug | 420
tableware | Cutlery Set | plate | 890
tableware | Serving Bowl | bowl | 320
knives | Chef's Knife | knife | 650
knives | Knife Block Set | knife | 2400
knives | Cutting Board | board | 320
knives | Y-Peeler | knife | 90
knives | Kitchen Scale | electronics | 380
clothing | Oxford Shirt | shirt | 890
clothing | Heavyweight T-Shirt | tshirt | 420
clothing | Knit Sweater | sweater | 1150
clothing | Hoodie | sweater | 980
clothing | Linen Shirt | shirt | 1050
bottoms | Chino Trousers | trousers | 950
bottoms | Wide-Leg Jeans | trousers | 1200
bottoms | Cargo Shorts | trousers | 680
bottoms | Joggers | trousers | 720
outerwear | Rain Shell | jacket | 2400
outerwear | Quilted Jacket | jacket | 2800
outerwear | Wool Coat | jacket | 4600
outerwear | Bomber Jacket | jacket | 2600
accessories | Leather Belt | bag | 620
accessories | Wool Scarf | sweater | 480
accessories | Baseball Cap | cap | 320
accessories | Beanie | cap | 260
accessories | Sunglasses | glasses | 890
accessories | Reading Glasses | glasses | 340
shoes | Canvas Sneakers | sneaker | 1100
shoes | Running Shoes | sneaker | 2400
shoes | Court Sneakers | sneaker | 1900
shoes | Trail Runners | sneaker | 2800
boots | Leather Boots | boot | 3200
boots | Chelsea Boots | boot | 2900
boots | Hiking Boots | boot | 3400
sandals | Leather Sandals | sneaker | 890
sandals | Slide Sandals | sneaker | 420
bags | Canvas Tote | bag | 560
bags | Leather Tote | bag | 2600
bags | Backpack | bag | 1400
bags | Laptop Backpack | bag | 1900
bags | Crossbody Bag | bag | 980
bags | Weekender Bag | bag | 2200
books | Novel | book | 280
books | Short Story Collection | book | 240
books | Translated Novel | book | 320
books | Poetry Collection | book | 210
nonfiction | Memoir | book | 290
nonfiction | Popular Science | book | 310
nonfiction | Business Book | book | 350
nonfiction | Essay Collection | book | 260
nonfiction | History Book | book | 380
children | Picture Book | book | 180
children | Middle-Grade Adventure | book | 220
children | Activity Book | book | 160
reference | Cookbook | book | 420
reference | Atlas | book | 650
reference | Dictionary | book | 540
reference | Study Guide | book | 300
reference | Bilingual Anthology | book | 280
sports | Adjustable Dumbbell | dumbbell | 3400
sports | Kettlebell | kettlebell | 1200
sports | Resistance Band Set | mat | 380
sports | Jump Rope | mat | 180
sports | Ab Wheel | wheel | 320
sports | Weight Bench | chair | 4200
running | Hydration Vest | bag | 1600
running | Running Belt | bag | 450
running | Reflective Jacket | jacket | 1200
running | Compression Socks | sneaker | 320
running | Foam Roller | tube | 380
team-sports | Football | ball | 420
team-sports | Basketball | ball | 520
team-sports | Volleyball | ball | 380
team-sports | Handball | ball | 340
yoga | Yoga Mat | mat | 520
yoga | Yoga Blocks | blocks | 260
yoga | Meditation Cushion | mat | 480
yoga | Pilates Ring | wheel | 340
toys | Building Blocks Set | blocks | 780
toys | Model Kit | blocks | 1200
toys | 1000-Piece Puzzle | puzzle | 380
toys | Wooden Puzzle | puzzle | 280
plush | Plush Bear | plush | 320
plush | Plush Bunny | plush | 280
plush | Plush Dinosaur | plush | 360
outdoor-play | Kids Football | ball | 240
outdoor-play | Beach Ball | ball | 120
outdoor-play | Kite | poles | 340
outdoor-play | Kick Scooter | wheel | 1800
games | Board Game | board | 650
games | Card Game | board | 280
games | Chess Set | board | 480
beauty | Face Serum | bottle | 650
beauty | Moisturiser | jar | 480
beauty | Cleansing Gel | tube | 320
beauty | Sunscreen SPF 50 | tube | 420
haircare | Shampoo | bottle | 280
haircare | Conditioner | bottle | 280
haircare | Hair Oil | bottle | 340
haircare | Hair Dryer | electronics | 1400
fragrance | Eau de Parfum | bottle | 1800
fragrance | Body Mist | bottle | 420
fragrance | Oud Oil | bottle | 2400
grooming | Beard Trimmer | electronics | 1200
grooming | Electric Shaver | electronics | 1900
grooming | Nail Care Kit | tools | 280
pantry | Olive Oil | bottle | 480
pantry | Basmati Rice | jar | 180
pantry | Pasta | box | 60
pantry | Red Lentils | jar | 90
pantry | Honey | jar | 260
pantry | Tahini | jar | 140
coffee-tea | Ground Coffee | jar | 320
coffee-tea | Coffee Beans | jar | 420
coffee-tea | Black Tea | box | 120
coffee-tea | Herbal Tea | box | 140
coffee-tea | Turkish Coffee | box | 180
sweets | Dark Chocolate | box | 180
sweets | Date Bar | box | 120
sweets | Halva | box | 140
sweets | Baklava Box | box | 320
spices | Cumin | jar | 60
spices | Paprika | jar | 70
spices | Cinnamon | jar | 80
spices | Mixed Spice | jar | 90
power-tools | Cordless Drill | drill | 2800
power-tools | Impact Driver | drill | 3400
power-tools | Angle Grinder | tools | 2600
power-tools | Rotary Tool | tools | 1900
hand-tools | Claw Hammer | hammer | 380
hand-tools | Screwdriver Set | wrench | 420
hand-tools | Adjustable Wrench | wrench | 280
hand-tools | Pliers Set | wrench | 340
hand-tools | Spirit Level | tools | 260
tool-storage | Toolbox | toolbox | 650
tool-storage | Tool Bag | toolbox | 480
tool-storage | Screw Assortment | screws | 180
tool-storage | Wall Anchor Kit | screws | 140
safety | Safety Helmet | helmet | 420
safety | Work Gloves | gloves | 180
safety | Safety Goggles | glasses | 220
safety | Ear Defenders | headphones | 260
plants | Terracotta Pot | plantpot | 180
plants | Planter Set | plantpot | 340
plants | Herb Seed Kit | seedpacket | 160
plants | Vegetable Seeds | seedpacket | 120
watering | Watering Can | wateringcan | 280
watering | Garden Hose | hose | 650
watering | Spray Bottle | spray | 120
watering | Drip Irrigation Kit | hose | 480
garden-tools | Hand Trowel | trowel | 140
garden-tools | Pruning Shears | knife | 320
garden-tools | Garden Fork | trowel | 260
garden-tools | Leaf Rake | tools | 380
outdoor | Patio Chair | chair | 2400
outdoor | Garden Bench | chair | 3400
outdoor | Parasol | poles | 1900
outdoor | Bird Feeder | basket | 240
outdoor | Solar Lantern | lantern | 380
dogs | Dog Food 12 kg | petbowl | 1200
dogs | Dog Leash | bone | 280
dogs | Chew Toy | bone | 120
dogs | Dog Bed | bed | 890
dogs | Dog Collar | bone | 220
cats | Cat Food 2 kg | petbowl | 480
cats | Cat Litter 10 L | petbowl | 320
cats | Cat Tree | shelf | 1600
cats | Scratching Post | poles | 540
cats | Cat Toy | plush | 140
small-pets | Hamster Cage | box | 1200
small-pets | Bird Cage | box | 1800
small-pets | Aquarium 40 L | box | 2400
small-pets | Fish Food | jar | 90
stationery | Notebook | notebook | 120
stationery | A5 Journal | notebook | 220
stationery | Gel Pen Set | pen | 180
stationery | Fountain Pen | pen | 890
stationery | Highlighter Set | pen | 140
paper | A4 Paper 500 Sheets | paperstack | 180
paper | Sticky Notes | paperstack | 60
paper | Sketch Pad | paperstack | 160
paper | Printer Paper 2500 | paperstack | 620
desk | Desk Organiser | box | 280
desk | Monitor Stand | shelf | 680
desk | Desk Lamp | lamp | 890
desk | Footrest | box | 420
print | All-in-One Printer | electronics | 4800
print | Label Printer | electronics | 1900
print | Ink Cartridge | box | 420
car-care | Car Shampoo | spray | 180
car-care | Microfibre Cloths | gloves | 160
car-care | Tyre Shine | spray | 140
car-care | Screen Wash Fluid | bottle | 90
car-interior | Seat Cover Set | mat | 890
car-interior | Steering Wheel Cover | wheel | 320
car-interior | Car Phone Holder | electronics | 280
car-interior | Boot Organiser | basket | 380
car-emergency | Jump Starter | charger | 2400
car-emergency | Tyre Inflator | electronics | 1200
car-emergency | Warning Triangle | tools | 180
car-emergency | First Aid Kit | box | 420
car-tools | Wheel Wrench | wrench | 340
car-tools | Jack Stand | tools | 890
car-tools | Tyre Pressure Gauge | electronics | 220
car-tools | Inspection Torch | lantern | 260
"""

# department slug -> (display name, one-line promise, [subcategory slugs in order])
DEPT_MAP = {
    "electronics": ("Electronics", "Sound, sight and the small machines that run a home",
                    ["audio", "wearables", "cameras", "smart-home"]),
    "computers": ("Computers", "Laptops, screens and the desk around them",
                  ["computers", "monitors", "peripherals", "storage"]),
    "mobiles": ("Mobiles", "Phones, cases, chargers and cables that hold up",
                ["mobiles", "cases", "power", "cables"]),
    "home": ("Home", "Furniture and the quiet objects that make a room",
             ["home", "tables", "storage", "bedroom", "decor"]),
    "kitchen": ("Kitchen", "Cookware, appliances and the table you serve on",
                ["kitchen", "bakeware", "appliances", "tableware", "knives"]),
    "clothing": ("Clothing", "Shirts, knits and outerwear cut for daily wear",
                 ["clothing", "bottoms", "outerwear", "accessories"]),
    "shoes": ("Shoes & Bags", "Sneakers, boots and bags that carry the day",
              ["shoes", "boots", "sandals", "bags"]),
    "books": ("Books", "Fiction, ideas and reference for a shelf worth keeping",
              ["books", "nonfiction", "children", "reference"]),
    "sports": ("Sports", "Training, running and the equipment that lasts",
               ["sports", "running", "team-sports", "yoga"]),
    "toys": ("Toys & Games", "Building, plush and games for long afternoons",
             ["toys", "plush", "outdoor-play", "games"]),
    "beauty": ("Beauty", "Skin, hair and fragrance without the noise",
               ["beauty", "haircare", "fragrance", "grooming"]),
    "groceries": ("Groceries", "Pantry staples, coffee and the good spice shelf",
                  ["pantry", "coffee-tea", "sweets", "spices"]),
    "tools": ("Tools", "Power tools, hand tools and the box they live in",
              ["power-tools", "hand-tools", "tool-storage", "safety"]),
    "garden": ("Garden", "Plants, watering and furniture for outside",
               ["plants", "watering", "garden-tools", "outdoor"]),
    "pets": ("Pets", "Food, beds and toys for the ones who live with you",
             ["dogs", "cats", "small-pets"]),
    "office": ("Office", "Paper, pens, desk kit and the printer",
               ["stationery", "paper", "desk", "print"]),
    "automotive": ("Automotive", "Care, cabin and emergency kit for the car",
                   ["car-care", "car-interior", "car-emergency", "car-tools"]),
}

BRANDS = {
    "electronics": ["Voltek", "Auralis", "Northwave", "Kestrel Audio", "Lumen Labs", "Orbita"],
    "computers": ["Nimbus", "Coreform", "Slate & Co", "Vantablack", "Pixelwork", "Meridian"],
    "mobiles": ["Handy", "Corvus", "Tela", "Ridge", "Portside", "Kilo"],
    "home": ["Foldwell", "Casa Norte", "Terra & Oak", "Loom House", "Bracken", "Vellum"],
    "kitchen": ["Ironpot", "Copperlane", "Sable", "Maison Rive", "Hearth", "Terracotta Co"],
    "clothing": ["Bracken", "Nord & Finch", "Atelier Nine", "Seam", "Cotton Row", "Halden"],
    "shoes": ["Stride", "Vantage", "Colt & Loom", "Roam", "Pace", "Tanner"],
    "books": ["Dar Saffron", "Nile Press", "Margin", "Chapter & Verse", "Blue Gate", "Qalam"],
    "sports": ["Ironhold", "Kinetic", "Forge Athletics", "Summit Line", "Tempo", "Anchor Fit"],
    "toys": ["Playform", "Wonderbox", "Brickhaus", "Tiny Orbit", "Kite & Co", "Puzzle Mill"],
    "beauty": ["Nara", "Botanica", "Serein", "Oud & Ash", "Dewpoint", "Lumen Skin"],
    "groceries": ["Nile Pantry", "Souq Harvest", "Beit", "Golden Grove", "Delta Mills", "Zaatar House"],
    "tools": ["Ironcraft", "Torque", "Anvil", "Gripwell", "Steelhand", "Workshop 9"],
    "garden": ["Greenline", "Terra", "Sunwell", "Rootwork", "Patio House", "Hose & Co"],
    "pets": ["Pawline", "Barkwell", "Whisker", "Nuzzle", "Pack & Co", "Kitty Club"],
    "office": ["Paperhaus", "Lignum", "Inkwell", "Deskline", "Folio", "Quill & Co"],
    "automotive": ["Roadmaster", "Axle", "Pitstop", "Torque Auto", "Highway", "Garage Nine"],
}

LINES = {
    "electronics": ["Aria", "Pulse", "Halo", "Orbit", "Echo", "Vega", "Nova", "Drift"],
    "computers": ["Slate", "Vertex", "Atlas", "Comet", "Prism", "Forge", "Tessera"],
    "mobiles": ["Edge", "Flux", "Mini", "Pro", "Air", "Core"],
    "home": ["Oslo", "Linen", "Terra", "Nord", "Cove", "Marlow", "Aster"],
    "kitchen": ["Chef", "Pro", "Everyday", "Copper", "Stone", "Bistro"],
    "clothing": ["Essential", "Heritage", "Relaxed", "Tailored", "Weekend", "Studio"],
    "shoes": ["Court", "Trail", "City", "Coast", "Field", "Motion"],
    "books": ["Modern Classics", "First Edition", "Reading Room", "Field Notes"],
    "sports": ["Pro", "Train", "Endure", "Core", "Peak", "Studio"],
    "toys": ["Junior", "Classic", "Deluxe", "Little", "Big Box"],
    "beauty": ["Daily", "Pure", "Glow", "Nocturne", "Ritual"],
    "groceries": ["Select", "Family", "Single Origin", "Traditional", "Reserve"],
    "tools": ["Pro", "Heavy Duty", "Compact", "Site", "Bench"],
    "garden": ["Balcony", "Terrace", "Grow", "Sun", "Patio"],
    "pets": ["Daily", "Comfort", "Puppy", "Senior", "Indoor"],
    "office": ["Studio", "Desk", "Archive", "Pocket", "Workshop"],
    "automotive": ["Road", "Daily", "All-Weather", "Garage", "Tourer"],
}

COLORS = {
    "default": ["Black", "White", "Sand", "Slate", "Forest", "Navy", "Terracotta", "Stone"],
    "clothing": ["Black", "White", "Ecru", "Olive", "Navy", "Rust", "Grey Melange", "Indigo"],
    "shoes": ["Black", "White", "Tan", "Olive", "Navy", "Grey"],
    "home": ["Natural", "Walnut", "Oak", "Charcoal", "Ivory", "Sage"],
    "kitchen": ["Matte Black", "Stainless", "Cream", "Copper", "Sage"],
    "beauty": ["50 ml", "100 ml", "200 ml"],
    "groceries": ["500 g", "1 kg", "2 kg", "5 kg"],
    "electronics": ["Black", "White", "Midnight Blue", "Silver", "Graphite"],
}

SIZE_SETS = {
    "clothing": ["XS", "S", "M", "L", "XL", "XXL"],
    "shoes": ["39", "40", "41", "42", "43", "44", "45"],
    "books": ["Paperback", "Hardcover"],
    "storage": ["40 L", "80 L", "120 L"],
    "electronics": ["Standard"],
    "home": ["Single", "Double", "King"],
    "default": ["Standard"],
}

# object -> specification rows (label, candidate values)
SPECS = {
    "earbuds": [("Driver", ["10 mm", "11 mm dynamic"]), ("Battery", ["6 h + 18 h case", "8 h + 24 h case"]),
                ("Noise cancelling", ["Hybrid ANC", "Passive"]), ("Bluetooth", ["5.3", "5.4"]),
                ("Water resistance", ["IPX4", "IPX5"]), ("Charging", ["USB-C", "USB-C + wireless"])],
    "headphones": [("Driver", ["40 mm", "45 mm"]), ("Battery", ["40 h", "60 h"]),
                   ("Noise cancelling", ["Adaptive ANC", "Passive"]), ("Weight", ["240 g", "285 g"]),
                   ("Foldable", ["Yes", "No"]), ("Cable", ["3.5 mm included", "None"])],
    "speaker": [("Output", ["10 W", "20 W", "40 W"]), ("Battery", ["12 h", "24 h"]),
                ("Water resistance", ["IPX7", "IPX5"]), ("Inputs", ["Bluetooth 5.3, AUX", "Bluetooth 5.4, USB-C"]),
                ("Weight", ["0.6 kg", "1.2 kg", "3.4 kg"])],
    "watch": [("Display", ['1.4" AMOLED', '1.8" AMOLED']), ("Battery", ["7 days", "14 days"]),
              ("Water resistance", ["5 ATM", "IP68"]), ("GPS", ["Built-in", "Phone-assisted"]),
              ("Case", ["Aluminium", "Stainless steel"]), ("Strap", ["Silicone", "Nylon"])],
    "camera": [("Sensor", ["24 MP APS-C", "26 MP APS-C", "1-inch CMOS"]), ("Video", ["4K 60p", "6K 30p"]),
               ("Stabilisation", ["In-body IBIS", "Digital"]), ("Mount", ["Interchangeable", "Fixed lens"]),
               ("Viewfinder", ["OLED EVF", "None"]), ("Weight", ["410 g", "620 g"])],
    "webcam": [("Resolution", ["1080p 30fps", "4K 30fps"]), ("Field of view", ["78°", "90°"]),
               ("Microphone", ["Dual stereo", "Single"]), ("Mount", ["Clip + tripod thread", "Clip"])],
    "laptop": [("Processor", ["Intel Core i5-1340P", "Intel Core i7-1360P", "AMD Ryzen 7 7840U", "Apple M3"]),
               ("Memory", ["8 GB", "16 GB", "32 GB"]), ("Storage", ["512 GB NVMe", "1 TB NVMe"]),
               ("Display", ['14" 1920x1200 IPS', '15.6" 2560x1600 IPS']), ("Battery", ["54 Wh", "70 Wh"]),
               ("Weight", ["1.2 kg", "1.5 kg", "1.9 kg"]), ("Ports", ["2x USB-C, 1x USB-A, HDMI", "2x USB-C, HDMI, SD"])],
    "monitor": [("Panel", ["IPS", "VA", "OLED"]), ("Resolution", ["2560x1440", "3440x1440", "3840x2160"]),
                ("Refresh rate", ["75 Hz", "144 Hz", "165 Hz"]), ("Colour", ["99% sRGB", "95% DCI-P3"]),
                ("Ports", ["2x HDMI, 1x DP", "HDMI, DP, USB-C 65 W"]), ("Stand", ["Height adjustable", "Tilt only"])],
    "keyboard": [("Layout", ["US ANSI", "UK ISO", "Arabic + English"]), ("Switches", ["Tactile brown", "Linear red", "Hot-swap"]),
                 ("Connection", ["USB-C wired", "Bluetooth + USB-C"]), ("Keycaps", ["PBT double-shot", "ABS"]),
                 ("Backlight", ["White", "RGB"])],
    "electronics": [("Power", ["18 W", "65 W", "120 W"]), ("Material", ["Aluminium", "Recycled ABS"]),
                    ("Warranty", ["1 year", "2 years"]), ("In the box", ["Cable, manual", "Unit, cable, pouch"])],
    "phone": [("Display", ['6.1" OLED 120 Hz', '6.7" OLED 120 Hz']), ("Chip", ["Octa-core 4 nm", "Octa-core 3 nm"]),
              ("Memory", ["8 GB", "12 GB"]), ("Storage", ["128 GB", "256 GB", "512 GB"]),
              ("Camera", ["50 MP + 12 MP", "108 MP + 8 MP + 2 MP"]), ("Battery", ["4500 mAh", "5000 mAh"]),
              ("Charging", ["33 W wired", "67 W wired, 30 W wireless"])],
    "charger": [("Output", ["20 W", "65 W", "100 W"]), ("Ports", ["1x USB-C", "2x USB-C, 1x USB-A"]),
                ("Protocol", ["USB-PD 3.0", "USB-PD PPS, QC 4+"]), ("Cable", ["Not included", "1 m USB-C included"])],
    "cable": [("Length", ["1 m", "2 m", "3 m"]), ("Rating", ["60 W", "100 W", "240 W"]),
              ("Data", ["480 Mbps", "10 Gbps"]), ("Jacket", ["Braided nylon", "TPE"])],
    "chair": [("Frame", ["Solid beech", "Powder-coated steel"]), ("Upholstery", ["Bouclé", "Linen blend", "Vegan leather"]),
              ("Seat height", ["44 cm", "47 cm"]), ("Max load", ["110 kg", "130 kg"]),
              ("Assembly", ["10 minutes", "20 minutes"])],
    "table": [("Top", ["Oak veneer", "Solid acacia", "MDF with walnut finish"]), ("Frame", ["Steel", "Solid wood"]),
              ("Dimensions", ["60 x 60 x 45 cm", "110 x 60 x 45 cm", "140 x 70 x 75 cm"]),
              ("Max load", ["30 kg", "50 kg"]), ("Assembly", ["Flat-pack, 15 minutes"])],
    "shelf": [("Material", ["Oak veneer", "Powder-coated steel", "Bamboo"]),
              ("Dimensions", ["80 x 30 x 180 cm", "60 x 25 x 90 cm"]), ("Shelves", ["4", "5"]),
              ("Max load per shelf", ["15 kg", "25 kg"]), ("Wall fixings", ["Included", "Required, not included"])],
    "bed": [("Frame", ["Solid pine", "Oak", "Upholstered"]), ("Size", ["Single 90x190", "Double 140x200", "King 180x200"]),
            ("Slats", ["Wooden slats included", "Sprungan base"]), ("Headboard", ["Included", "Sold separately"])],
    "bedding": [("Material", ["100% long-staple cotton", "Linen blend", "Microfibre"]),
                ("Thread count", ["200", "300", "400"]), ("Sizes", ["Single", "Double", "King"]),
                ("Care", ["Machine wash 40°", "Machine wash 60°"]), ("Certification", ["OEKO-TEX", "None"])],
    "lamp": [("Bulb", ["E27, not included", "Integrated LED 9 W"]), ("Colour temperature", ["2700 K", "3000 K, dimmable"]),
             ("Material", ["Linen shade, brass base", "Ceramic, cotton shade"]), ("Height", ["38 cm", "52 cm"]),
             ("Switch", ["Inline", "Touch dimmer"])],
    "mirror": [("Frame", ["Oak", "Black steel", "None"]), ("Glass", ["4 mm float", "5 mm float, bevelled"]),
               ("Dimensions", ["50 x 70 cm", "60 x 90 cm"]), ("Hanging", ["Horizontal or vertical", "Vertical"])],
    "vase": [("Material", ["Stoneware", "Glass", "Ceramic"]), ("Height", ["18 cm", "28 cm", "40 cm"]),
             ("Finish", ["Matte glaze", "Hand-thrown", "Smoked glass"]), ("Watertight", ["Yes", "No, for dried stems"])],
    "frame": [("Size", ["A4", "A3", "30 x 40 cm"]), ("Frame", ["Oak", "Black aluminium"]),
              ("Glazing", ["Acrylic", "Glass"]), ("Mount", ["White mount included", "None"])],
    "clock": [("Diameter", ["30 cm", "40 cm"]), ("Movement", ["Silent quartz", "Sweep quartz"]),
              ("Face", ["White", "Black", "Natural"]), ("Power", ["1x AA", "2x AA"])],
    "basket": [("Material", ["Seagrass", "Felt", "Cotton rope"]), ("Dimensions", ["30 x 30 x 30 cm", "40 x 35 x 35 cm"]),
               ("Lid", ["Included", "None"]), ("Care", ["Spot clean", "Wipe clean"])],
    "box": [("Material", ["Recycled board", "Fabric-wrapped", "Polypropylene"]), ("Dimensions", ["40 x 30 x 20 cm", "60 x 40 x 25 cm"]),
            ("Lid", ["Yes", "No"]), ("Stackable", ["Yes", "No"])],
    "pan": [("Diameter", ["24 cm", "28 cm", "32 cm"]), ("Base", ["Forged aluminium", "3-ply stainless"]),
            ("Coating", ["Ceramic non-stick", "PTFE-free non-stick", "None"]), ("Oven safe", ["Up to 220 °C", "Up to 260 °C"]),
            ("Hob", ["All hobs including induction", "Gas and electric"]), ("Handle", ["Stay-cool steel", "Cast stainless"])],
    "pot": [("Capacity", ["3 L", "5 L", "7 L"]), ("Material", ["Cast iron, enamel", "Stainless steel"]),
            ("Oven safe", ["Up to 260 °C", "Up to 240 °C"]), ("Hob", ["All hobs including induction"]),
            ("Weight", ["3.2 kg", "5.1 kg"])],
    "tin": [("Size", ["1 lb", "2 lb"]), ("Material", ["Carbon steel, non-stick", "Aluminised steel"]),
            ("Dimensions", ["20 x 11 x 7 cm", "23 x 13 x 7 cm"]), ("Care", ["Hand wash", "Dishwasher safe"])],
    "mat": [("Material", ["Natural rubber", "TPE", "Cotton"]), ("Thickness", ["4 mm", "6 mm"]),
            ("Dimensions", ["183 x 61 cm", "183 x 66 cm"]), ("Grip", ["Wet grip", "Dry grip"]),
            ("Care", ["Wipe clean", "Machine wash 30°"])],
    "bowl": [("Capacity", ["1.5 L", "3 L"]), ("Material", ["Stainless steel", "Stoneware", "Borosilicate"]),
             ("Set size", ["1", "2", "3"]), ("Dishwasher", ["Yes", "No"])],
    "blender": [("Power", ["600 W", "1000 W", "1400 W"]), ("Jug", ["1.5 L plastic", "2 L glass"]),
                ("Speeds", ["2 + pulse", "10 + pulse"]), ("Programmes", ["None", "Smoothie, ice, soup"]),
                ("Dishwasher-safe parts", ["Jug and lid", "Jug, lid and blades"])],
    "kettle": [("Capacity", ["1.5 L", "1.7 L"]), ("Power", ["2200 W", "3000 W"]),
               ("Body", ["Stainless steel", "Glass", "Ceramic"]), ("Filter", ["Removable limescale filter"]),
               ("Keep warm", ["Yes", "No"])],
    "toaster": [("Slots", ["2", "4"]), ("Power", ["900 W", "1400 W"]), ("Browning levels", ["6", "7"]),
                ("Body", ["Stainless steel", "Matte plastic"]), ("Crumb tray", ["Removable"])],
    "plate": [("Set size", ["4", "6", "12"]), ("Material", ["Porcelain", "Stoneware", "18/10 steel"]),
              ("Diameter", ["21 cm", "27 cm"]), ("Dishwasher", ["Yes"]), ("Microwave", ["Yes", "No"])],
    "mug": [("Set size", ["2", "4", "6"]), ("Capacity", ["250 ml", "350 ml"]), ("Material", ["Stoneware", "Porcelain"]),
            ("Dishwasher", ["Yes"]), ("Microwave", ["Yes"])],
    "knife": [("Blade", ["German stainless steel", "Carbon steel", "Damascus 67 layers"]),
              ("Length", ["15 cm", "20 cm", "23 cm"]), ("Hardness", ["56 HRC", "60 HRC"]),
              ("Handle", ["Pakkawood", "Micarta"]), ("Care", ["Hand wash only"])],
    "board": [("Material", ["Acacia", "Bamboo", "Polypropylene"]), ("Size", ["30 x 20 cm", "45 x 30 cm"]),
              ("Thickness", ["2 cm", "3 cm"]), ("Juice groove", ["Yes", "No"]), ("Care", ["Hand wash, oil monthly"])],
    "shirt": [("Fabric", ["100% cotton oxford", "Cotton-linen", "Poplin"]), ("Fit", ["Regular", "Slim", "Relaxed"]),
              ("Collar", ["Button-down", "Cutaway"]), ("Care", ["Machine wash 30°", "Machine wash 40°"]),
              ("Origin", ["Portugal", "Egypt", "Turkey"])],
    "tshirt": [("Fabric", ["220 gsm organic cotton", "180 gsm cotton"]), ("Fit", ["Regular", "Boxy"]),
               ("Neck", ["Ribbed crew", "Crew"]), ("Care", ["Machine wash 30°"]), ("Origin", ["Egypt", "Portugal"])],
    "sweater": [("Fabric", ["Merino wool", "Cotton-cashmere", "Lambswool"]), ("Fit", ["Regular", "Relaxed"]),
                ("Gauge", ["12 gg", "7 gg"]), ("Care", ["Hand wash cold", "Dry clean"])],
    "jacket": [("Shell", ["2-layer recycled nylon", "Waxed cotton", "Wool blend"]),
               ("Waterproofing", ["10,000 mm", "Water repellent", "None"]), ("Lining", ["Mesh", "Quilted"]),
               ("Pockets", ["2 hand, 1 chest", "2 hand, 1 chest, 1 inner"]), ("Care", ["Machine wash cold", "Sponge clean"])],
    "trousers": [("Fabric", ["98% cotton, 2% elastane", "Selvedge denim 13 oz", "Cotton twill"]),
                 ("Fit", ["Straight", "Slim", "Wide leg"]), ("Rise", ["Mid", "High"]),
                 ("Inseam", ["30 in", "32 in", "34 in"]), ("Care", ["Machine wash 30°"])],
    "cap": [("Fabric", ["Cotton twill", "Wool blend", "Recycled poly"]), ("Closure", ["Strapback", "Snapback", "Fitted"]),
            ("Brim", ["Curved", "Flat"]), ("Size", ["One size", "S/M", "L/XL"])],
    "glasses": [("Frame", ["Acetate", "Stainless steel", "Titanium"]), ("Lens", ["Polarised CR-39", "Polycarbonate", "Blue-light filter"]),
                ("UV", ["UV400"]), ("Width", ["138 mm", "145 mm"]), ("Case", ["Included"])],
    "sneaker": [("Upper", ["Canvas", "Engineered mesh", "Full-grain leather"]), ("Sole", ["Vulcanised rubber", "EVA foam"]),
                ("Drop", ["8 mm", "10 mm"]), ("Weight", ["240 g", "310 g"]), ("Fit", ["True to size", "Size up half"])],
    "boot": [("Upper", ["Full-grain leather", "Suede", "Nubuck"]), ("Sole", ["Commando rubber", "Leather welt"]),
             ("Construction", ["Goodyear welt", "Cemented"]), ("Shaft", ["12 cm", "15 cm"]), ("Care", ["Leather cream"])],
    "bag": [("Material", ["Waxed canvas", "Full-grain leather", "Recycled nylon"]),
            ("Capacity", ["12 L", "20 L", "28 L"]), ("Laptop sleeve", ["Fits 14-inch", "Fits 16-inch", "None"]),
            ("Hardware", ["Antique brass", "Matte black"]), ("Warranty", ["2 years", "Lifetime"])],
    "book": [("Format", ["Paperback", "Hardcover"]), ("Pages", ["224", "312", "448", "560"]),
             ("Language", ["English", "Arabic", "Bilingual"]), ("Publisher", ["Nile Press", "Dar Saffron", "Margin"]),
             ("ISBN", ["978-1-0000-0000-0"]), ("Dimensions", ["13 x 20 cm", "15 x 23 cm"])],
    "dumbbell": [("Weight range", ["2–10 kg per hand", "5–24 kg per hand"]), ("Adjustment", ["Dial", "Pin"]),
                 ("Material", ["Cast iron, rubber coated"]), ("Increments", ["2 kg", "2.5 kg"]), ("Warranty", ["2 years"])],
    "kettlebell": [("Weight", ["8 kg", "12 kg", "16 kg", "24 kg"]), ("Material", ["Cast iron, powder coated"]),
                   ("Handle", ["Wide, 35 mm"]), ("Base", ["Flat"]), ("Finish", ["Matte"])],
    "ball": [("Size", ["Size 4", "Size 5"]), ("Material", ["Hand-stitched PU", "Thermally bonded"]),
             ("Bladder", ["Butyl"]), ("Weight", ["410 g", "430 g"]), ("Use", ["Grass and turf", "Indoor and outdoor"])],
    "plush": [("Height", ["25 cm", "40 cm", "55 cm"]), ("Filling", ["Recycled polyester"]),
              ("Fabric", ["Velboa", "Cotton plush"]), ("Washable", ["Surface wash", "Machine wash 30°"]),
              ("Age", ["0+", "3+"])],
    "board": [("Players", ["2–4", "2–6"]), ("Play time", ["30 min", "60–90 min"]), ("Age", ["8+", "12+"]),
              ("Contents", ["Board, 120 cards, 4 pawns", "Board, 60 tiles, rules"]), ("Language", ["English", "Arabic and English"])],
    "puzzle": [("Pieces", ["500", "1000", "2000"]), ("Finished size", ["50 x 70 cm", "68 x 48 cm"]),
               ("Material", ["Recycled board"]), ("Age", ["8+", "12+"])],
    "blocks": [("Pieces", ["240", "520", "900"]), ("Material", ["ABS", "Beech wood"]),
               ("Age", ["4+", "6+"]), ("Storage", ["Box included", "Bag included"])],
    "bottle": [("Volume", ["100 ml", "250 ml", "500 ml", "1 L"]), ("Material", ["Amber glass", "Recycled PET", "Aluminium"]),
               ("Dispenser", ["Pump", "Dropper", "Flip cap"]), ("Shelf life", ["12 months after opening", "24 months"]),
               ("Made in", ["Egypt", "France", "Turkey"])],
    "jar": [("Net weight", ["200 g", "500 g", "1 kg"]), ("Packaging", ["Glass jar", "PET jar"]),
            ("Origin", ["Egypt", "Greece", "Turkey"]), ("Storage", ["Cool, dry place"]), ("Allergens", ["None", "Contains sesame"])],
    "tube": [("Volume", ["50 ml", "75 ml", "100 ml"]), ("Texture", ["Gel", "Cream"]),
             ("Skin type", ["All", "Oily", "Dry"]), ("Fragrance", ["None", "Light"]), ("SPF", ["None", "30", "50"])],
    "petbowl": [("Weight", ["2 kg", "12 kg"]), ("Life stage", ["Adult", "Puppy", "All"]),
                ("Protein", ["24%", "28%"]), ("Bag", ["Resealable"]), ("Made in", ["Egypt", "Netherlands"])],
    "bone": [("Size", ["S", "M", "L"]), ("Material", ["Natural rubber", "Nylon", "Rope"]),
             ("Chew strength", ["Moderate", "Strong"]), ("Dishwasher safe", ["Yes", "No"])],
    "notebook": [("Pages", ["96", "160", "240"]), ("Paper", ["100 gsm ivory", "90 gsm white"]),
                 ("Binding", ["Lay-flat sewn", "Spiral"]), ("Ruling", ["Lined", "Dotted", "Plain"]),
                 ("Size", ["A5", "A4", "B6"])],
    "pen": [("Tip", ["0.5 mm", "0.7 mm", "1.1 mm stub"]), ("Ink", ["Pigment gel", "Fountain, blue"]),
            ("Body", ["Recycled plastic", "Brass", "Aluminium"]), ("Refillable", ["Yes", "No"]), ("Pack", ["1", "5", "12"])],
    "paperstack": [("Sheets", ["100", "500", "2500"]), ("Weight", ["80 gsm", "90 gsm"]),
                   ("Size", ["A4", "A5"]), ("Finish", ["Matte", "Satin"]), ("Recycled", ["Yes", "No"])],
    "tools": [("Power", ["18 V", "12 V", "Corded 800 W"]), ("No-load speed", ["0–1500 rpm", "0–2800 rpm"]),
              ("Chuck", ["13 mm keyless"]), ("Battery", ["2.0 Ah, 2 included", "4.0 Ah, 2 included"]),
              ("Case", ["Included", "Not included"]), ("Warranty", ["2 years", "3 years"])],
    "drill": [("Torque", ["45 Nm", "60 Nm", "80 Nm"]), ("Chuck", ["13 mm keyless"]),
              ("Battery", ["18 V 2.0 Ah x2", "18 V 4.0 Ah x2"]), ("Speeds", ["2"]),
              ("Case", ["Included"]), ("Warranty", ["2 years", "3 years"])],
    "wrench": [("Sizes", ["6–22 mm", "8–24 mm"]), ("Material", ["Chrome vanadium steel"]),
               ("Finish", ["Chrome", "Black oxide"]), ("Pieces", ["8", "12", "24"]), ("Case", ["Roll", "Case"])],
    "hammer": [("Head weight", ["450 g", "680 g"]), ("Handle", ["Hickory", "Fibreglass"]),
               ("Length", ["33 cm", "38 cm"]), ("Head", ["Forged steel"])],
    "screws": [("Pieces", ["300", "600", "1200"]), ("Material", ["Zinc-plated steel", "Stainless"]),
               ("Sizes", ["3–6 mm", "4–8 mm"]), ("Case", ["Compartment box"])],
    "helmet": [("Standard", ["EN 397"]), ("Material", ["HDPE shell"]), ("Adjustment", ["Ratchet 53–64 cm"]),
               ("Weight", ["340 g"]), ("Chin strap", ["Included"])],
    "gloves": [("Size", ["M", "L", "XL"]), ("Material", ["Nitrile-coated knit", "Microfibre", "Goat leather"]),
               ("Cut resistance", ["Level B", "Level D", "None"]), ("Pack", ["1 pair", "3 pairs", "12 cloths"])],
    "plantpot": [("Diameter", ["18 cm", "24 cm", "30 cm"]), ("Material", ["Terracotta", "Stoneware", "Recycled plastic"]),
                 ("Drainage hole", ["Yes"]), ("Saucer", ["Included", "Not included"])],
    "seedpacket": [("Seeds", ["60", "120", "250"]), ("Season", ["Autumn", "Spring", "All year"]),
                   ("Sun", ["Full sun", "Partial shade"]), ("Germination", ["7–14 days"])],
    "wateringcan": [("Capacity", ["1.5 L", "5 L", "10 L"]), ("Material", ["Galvanised steel", "Recycled plastic"]),
                    ("Rose head", ["Removable"]), ("Spout", ["Long, balanced"])],
    "hose": [("Length", ["10 m", "20 m", "30 m"]), ("Diameter", ['1/2"']), ("Material", ["Reinforced PVC"]),
             ("Fittings", ["Quick-connect included", "Standard"])],
    "trowel": [("Blade", ["Stainless steel"]), ("Handle", ["Ash wood", "Rubber"]), ("Length", ["30 cm", "35 cm"])],
    "lantern": [("Power", ["Solar + USB", "Battery"]), ("Runtime", ["8 h", "12 h"]), ("Brightness", ["80 lm", "200 lm"]),
                ("Water resistance", ["IP44", "IP65"])],
    "poles": [("Height", ["2.4 m", "3 m"]), ("Material", ["Aluminium", "Fibreglass"]),
              ("Weight", ["1.4 kg", "2.2 kg"]), ("Base", ["Cross base included", "Not included"])],
    "bottle2": [("Volume", ["750 ml", "1 L"]), ("Material", ["Tritan", "Stainless steel"])],
    "blocks2": [("Pieces", ["40", "80"])],
}

GENERIC_SPECS = [("Material", ["Recycled ABS", "Aluminium", "Cotton", "Stoneware"]),
                 ("Dimensions", ["24 x 16 x 8 cm", "32 x 22 x 12 cm"]),
                 ("Weight", ["0.4 kg", "1.1 kg"]),
                 ("Warranty", ["1 year", "2 years"]),
                 ("Care", ["Wipe clean", "Hand wash"])]
