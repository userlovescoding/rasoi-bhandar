/* ===================================
   RASOI BHANDAR - STORAGE MANAGER
   localStorage with Versioning & Backup
   =================================== */

const StorageManager = {
    // Configuration
    APP_VERSION: '1.0.0',
    STORAGE_KEY: 'rasoiBhandar',
    BACKUP_REMINDER_DAYS: 7,
    MAX_HISTORY_ITEMS: 20,

    // Default Master List (Indian Grocery Items - UPDATED with Default 1 for Food)
    DEFAULT_MASTER_LIST: [
        // Grains & Cereals (Default 1 KG/Unit)
        { id: 'gr-001', name: 'Basmati Rice', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-002', name: 'Sona Masoori Rice', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-003', name: 'Kolam Rice', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-004', name: 'Parboiled Rice', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-005', name: 'Broken Rice', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-006', name: 'Wheat Flour (Atta)', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-007', name: 'Refined Flour (Maida)', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-008', name: 'Semolina (Suji / Rava)', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-009', name: 'Broken Wheat (Dalia)', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-010', name: 'Flattened Rice (Poha)', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-011', name: 'Sago (Sabudana)', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-012', name: 'Cornflakes', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },
        { id: 'gr-013', name: 'Oats', category: 'Grains', defaultWeight: 1, defaultUnits: 1 },

        // Pulses (Daals) (Default 1 KG/Unit)
        { id: 'pul-001', name: 'Toor Dal (Arhar)', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-002', name: 'Moong Dal – Yellow Split', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-003', name: 'Moong Dal – Whole Green', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-004', name: 'Urad Dal – Split', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-005', name: 'Urad Dal – Whole', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-006', name: 'Chana Dal', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-007', name: 'Masoor Dal – Red Split', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-008', name: 'Masoor Dal – Whole', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-009', name: 'Kabuli Chana (White Chickpeas)', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-010', name: 'Kala Chana (Black Chickpeas)', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-011', name: 'Rajma (Kidney Beans)', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-012', name: 'Lobia (Black Eyed Peas)', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },
        { id: 'pul-013', name: 'Horse Gram (Kulthi)', category: 'Pulses', defaultWeight: 1, defaultUnits: 1 },

        // Spices – Whole (Default 1 KG/Unit)
        { id: 'spw-001', name: 'Cumin Seeds (Jeera)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-002', name: 'Mustard Seeds (Rai)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-003', name: 'Coriander Seeds', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-004', name: 'Fennel Seeds (Saunf)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-005', name: 'Fenugreek Seeds (Methi)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-006', name: 'Nigella Seeds (Kalonji)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-007', name: 'Carom Seeds (Ajwain)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-008', name: 'Bay Leaf (Tej Patta)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-009', name: 'Cinnamon Stick (Dalchini)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-010', name: 'Cloves (Laung)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-011', name: 'Green Cardamom (Elaichi)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-012', name: 'Black Cardamom', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-013', name: 'Black Peppercorns', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-014', name: 'Star Anise', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spw-015', name: 'Mace (Javitri)', category: 'Spices-Whole', defaultWeight: 1, defaultUnits: 1 },

        // Spices – Powdered & Blended (Default 1 KG/Unit)
        { id: 'spp-001', name: 'Turmeric Powder', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-002', name: 'Red Chilli Powder', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-003', name: 'Coriander Powder', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-004', name: 'Cumin Powder', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-005', name: 'Garam Masala', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-006', name: 'Chaat Masala', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-007', name: 'Pav Bhaji Masala', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-008', name: 'Sambhar Masala', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-009', name: 'Biryani Masala', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-010', name: 'Curry Powder', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-011', name: 'Meat Masala', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-012', name: 'Fish Curry Masala', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-013', name: 'Kitchen King Masala', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-014', name: 'Black Salt (Kala Namak)', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-015', name: 'Rock Salt (Sendha Namak)', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-016', name: 'Asafoetida (Hing)', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-017', name: 'Dry Mango Powder (Amchur)', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },
        { id: 'spp-018', name: 'Tamarind Powder / Paste', category: 'Spices-Powder', defaultWeight: 1, defaultUnits: 1 },

        // Oils & Fats (Default 1 KG/Unit)
        { id: 'oil-001', name: 'Mustard Oil', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-002', name: 'Groundnut Oil', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-003', name: 'Sunflower Oil', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-004', name: 'Soybean Oil', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-005', name: 'Coconut Oil', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-006', name: 'Olive Oil (Cooking or EV)', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-007', name: 'Sesame Oil (Til Oil)', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-008', name: 'Rice Bran Oil', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-009', name: 'Vanaspati', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },
        { id: 'oil-010', name: 'Ghee (Cow / Buffalo)', category: 'Oils & Fats', defaultWeight: 1, defaultUnits: 1 },

        // Dairy Products (Default 1 KG/Unit)
        { id: 'dai-001', name: 'Milk (Toned / Full Cream)', category: 'Dairy', defaultWeight: 1, defaultUnits: 1 },
        { id: 'dai-002', name: 'Curd / Yogurt', category: 'Dairy', defaultWeight: 1, defaultUnits: 1 },
        { id: 'dai-003', name: 'Paneer', category: 'Dairy', defaultWeight: 1, defaultUnits: 1 },
        { id: 'dai-004', name: 'Buttermilk (Chaas)', category: 'Dairy', defaultWeight: 1, defaultUnits: 1 },
        { id: 'dai-005', name: 'Lassi', category: 'Dairy', defaultWeight: 1, defaultUnits: 1 },
        { id: 'dai-006', name: 'Cream (Malai)', category: 'Dairy', defaultWeight: 1, defaultUnits: 1 },
        { id: 'dai-007', name: 'Cheese (Slices / Cubes)', category: 'Dairy', defaultWeight: 1, defaultUnits: 1 },

        // Vegetables (Fresh) (Default 1 KG/Unit)
        { id: 'veg-001', name: 'Potato', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-002', name: 'Onion', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-003', name: 'Tomato', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-004', name: 'Garlic', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-005', name: 'Ginger', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-006', name: 'Green Chilli', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-007', name: 'Brinjal', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-008', name: 'Ladyfinger (Bhindi)', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-009', name: 'Bottle Gourd (Lauki)', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-010', name: 'Ridge Gourd (Turai)', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-011', name: 'Bitter Gourd (Karela)', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-012', name: 'Cauliflower', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-013', name: 'Cabbage', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-014', name: 'Spinach', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-015', name: 'Fenugreek Leaves (Methi)', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-016', name: 'Coriander Leaves', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-017', name: 'Curry Leaves', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-018', name: 'Carrot', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-019', name: 'Beetroot', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-020', name: 'Radish', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-021', name: 'Capsicum', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-022', name: 'Green Peas', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-023', name: 'French Beans', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-024', name: 'Pumpkin', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-025', name: 'Cucumber', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },
        { id: 'veg-026', name: 'Lemon', category: 'Vegetables', defaultWeight: 1, defaultUnits: 1 },

        // Fruits (Common & Seasonal) (Default 1 KG/Unit)
        { id: 'fru-001', name: 'Banana', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-002', name: 'Apple', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-003', name: 'Orange', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-004', name: 'Pomegranate', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-005', name: 'Guava', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-006', name: 'Papaya', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-007', name: 'Watermelon', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-008', name: 'Muskmelon', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-009', name: 'Grapes', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-010', name: 'Mango', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-011', name: 'Sapota (Chikoo)', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },
        { id: 'fru-012', name: 'Pineapple', category: 'Fruits', defaultWeight: 1, defaultUnits: 1 },

        // Beverages & Drink Mixes (Default 1 KG/Unit)
        { id: 'bev-001', name: 'Tea Leaves', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-002', name: 'Tea Bags', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-003', name: 'Instant Coffee', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-004', name: 'Filter Coffee', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-005', name: 'Green Tea', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-006', name: 'Lemon Tea', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-007', name: 'Sugar', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-008', name: 'Jaggery (Gur)', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-009', name: 'Glucose Powder', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-010', name: 'Chocolate Drink Powder', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-011', name: 'Health Drink Mix', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-012', name: 'Fruit Syrups / Sharbat', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },
        { id: 'bev-013', name: 'Oral Rehydration Salts (ORS)', category: 'Beverages', defaultWeight: 1, defaultUnits: 1 },

        // Snacks & Ready-to-Eat (Default 1 KG/Unit)
        { id: 'snk-001', name: 'Parle-G / Marie Biscuits', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-002', name: 'Sweet Biscuits', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-003', name: 'Cream Biscuits', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-004', name: 'Toast / Rusks', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-005', name: 'Namkeen (Mixture, Bhujia)', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-006', name: 'Potato Chips', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-007', name: 'Popcorn', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-008', name: 'Instant Noodles', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-009', name: 'Pasta', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-010', name: 'Macaroni', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-011', name: 'Ready-to-Cook Idli Mix', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-012', name: 'Ready-to-Cook Dosa Mix', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-013', name: 'Ready-to-Cook Upma Mix', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-014', name: 'Instant Soup Powder', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-015', name: 'Tomato Ketchup', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-016', name: 'Chilli Sauce', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-017', name: 'Mayonnaise', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-018', name: 'Pickles – Mango / Lemon / Mixed', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-019', name: 'Chutney – Tamarind / Coconut / Mint', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },
        { id: 'snk-020', name: 'Fruit Jam', category: 'Snacks', defaultWeight: 1, defaultUnits: 1 },

        // Cleaning – Clothes (Original Defaults)
        { id: 'clc-001', name: 'Washing Powder', category: 'Cleaning-Clothes', defaultWeight: 1, defaultUnits: 0 },
        { id: 'clc-002', name: 'Detergent Bar', category: 'Cleaning-Clothes', defaultWeight: 0, defaultUnits: 4 },
        { id: 'clc-003', name: 'Liquid Detergent', category: 'Cleaning-Clothes', defaultWeight: 1, defaultUnits: 1 },
        { id: 'clc-004', name: 'Fabric Conditioner', category: 'Cleaning-Clothes', defaultWeight: 0.5, defaultUnits: 1 },
        { id: 'clc-005', name: 'Stain Remover', category: 'Cleaning-Clothes', defaultWeight: 0, defaultUnits: 1 },

        // Cleaning – Utensils & Kitchen (Original Defaults)
        { id: 'clk-001', name: 'Dishwashing Bar', category: 'Cleaning-Kitchen', defaultWeight: 0, defaultUnits: 2 },
        { id: 'clk-002', name: 'Dishwashing Liquid', category: 'Cleaning-Kitchen', defaultWeight: 0.5, defaultUnits: 1 },
        { id: 'clk-003', name: 'Scrub Pad', category: 'Cleaning-Kitchen', defaultWeight: 0, defaultUnits: 1 },
        { id: 'clk-004', name: 'Steel Wool (Juna)', category: 'Cleaning-Kitchen', defaultWeight: 0, defaultUnits: 1 },

        // Cleaning – Home (Original Defaults)
        { id: 'clh-001', name: 'Floor Cleaner', category: 'Cleaning-Home', defaultWeight: 1, defaultUnits: 1 },
        { id: 'clh-002', name: 'Phenyl', category: 'Cleaning-Home', defaultWeight: 1, defaultUnits: 1 },
        { id: 'clh-003', name: 'Toilet Cleaner', category: 'Cleaning-Home', defaultWeight: 0.75, defaultUnits: 1 },
        { id: 'clh-004', name: 'Glass Cleaner', category: 'Cleaning-Home', defaultWeight: 0.5, defaultUnits: 1 },
        { id: 'clh-005', name: 'Room Freshener', category: 'Cleaning-Home', defaultWeight: 0, defaultUnits: 1 },
        { id: 'clh-006', name: 'Insect Repellent Spray', category: 'Cleaning-Home', defaultWeight: 0, defaultUnits: 1 },
        { id: 'clh-007', name: 'Mosquito Coil / Liquid Vaporizer', category: 'Cleaning-Home', defaultWeight: 0, defaultUnits: 1 },
        { id: 'clh-008', name: 'Naphthalene Balls', category: 'Cleaning-Home', defaultWeight: 0.1, defaultUnits: 1 },

        // Household Essentials (Original Defaults)
        { id: 'hse-001', name: 'Matchbox', category: 'Household', defaultWeight: 0, defaultUnits: 10 },
        { id: 'hse-002', name: 'Gas Lighter', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-003', name: 'Cotton', category: 'Household', defaultWeight: 0.05, defaultUnits: 1 },
        { id: 'hse-004', name: 'Earbuds', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-005', name: 'Paper Towels', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-006', name: 'Aluminum Foil', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-007', name: 'Cling Wrap', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-008', name: 'Garbage Bags', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-009', name: 'Antiseptic Liquid', category: 'Household', defaultWeight: 0.5, defaultUnits: 1 },
        { id: 'hse-010', name: 'Antiseptic Cream', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-011', name: 'First Aid Items', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-012', name: 'Shoe Polish', category: 'Household', defaultWeight: 0, defaultUnits: 1 },
        { id: 'hse-013', name: 'Batteries', category: 'Household', defaultWeight: 0, defaultUnits: 4 },

        // Personal Care – Body & Hair (Original Defaults)
        { id: 'pcb-001', name: 'Bath Soap', category: 'Personal Care', defaultWeight: 0, defaultUnits: 4 },
        { id: 'pcb-002', name: 'Body Wash', category: 'Personal Care', defaultWeight: 0.5, defaultUnits: 1 },
        { id: 'pcb-003', name: 'Shampoo', category: 'Personal Care', defaultWeight: 0.5, defaultUnits: 1 },
        { id: 'pcb-004', name: 'Conditioner', category: 'Personal Care', defaultWeight: 0.25, defaultUnits: 1 },
        { id: 'pcb-005', name: 'Face Wash', category: 'Personal Care', defaultWeight: 0.15, defaultUnits: 1 },
        { id: 'pcb-006', name: 'Face Cream', category: 'Personal Care', defaultWeight: 0.1, defaultUnits: 1 },
        { id: 'pcb-007', name: 'Body Lotion', category: 'Personal Care', defaultWeight: 0.4, defaultUnits: 1 },
        { id: 'pcb-008', name: 'Hair Oil', category: 'Personal Care', defaultWeight: 0.3, defaultUnits: 1 },
        { id: 'pcb-009', name: 'Comb / Hair Brush', category: 'Personal Care', defaultWeight: 0, defaultUnits: 1 },

        // Personal Care – Oral Hygiene (Original Defaults)
        { id: 'pco-001', name: 'Toothpaste', category: 'Oral Care', defaultWeight: 0.1, defaultUnits: 1 },
        { id: 'pco-002', name: 'Toothbrush', category: 'Oral Care', defaultWeight: 0, defaultUnits: 4 },
        { id: 'pco-003', name: 'Tongue Cleaner', category: 'Oral Care', defaultWeight: 0, defaultUnits: 1 },
        { id: 'pco-004', name: 'Mouthwash', category: 'Oral Care', defaultWeight: 0.3, defaultUnits: 1 },

        // Personal Care – Hygiene & Grooming (Original Defaults)
        { id: 'pch-001', name: 'Sanitary Pads', category: 'Hygiene', defaultWeight: 0, defaultUnits: 1 },
        { id: 'pch-002', name: 'Shaving Cream', category: 'Hygiene', defaultWeight: 0.15, defaultUnits: 1 },
        { id: 'pch-003', name: 'Razor', category: 'Hygiene', defaultWeight: 0, defaultUnits: 1 },
        { id: 'pch-004', name: 'Talcum Powder', category: 'Hygiene', defaultWeight: 0.25, defaultUnits: 1 },
        { id: 'pch-005', name: 'Deodorant', category: 'Hygiene', defaultWeight: 0.15, defaultUnits: 1 },
        { id: 'pch-006', name: 'Nail Cutter', category: 'Hygiene', defaultWeight: 0, defaultUnits: 1 },
        { id: 'pch-007', name: 'Cotton Buds', category: 'Hygiene', defaultWeight: 0, defaultUnits: 1 },

        // Puja Items (Original Defaults)
        { id: 'puj-001', name: 'Incense Sticks (Agarbatti)', category: 'Puja', defaultWeight: 0, defaultUnits: 1 },
        { id: 'puj-002', name: 'Camphor (Kapoor)', category: 'Puja', defaultWeight: 0.05, defaultUnits: 1 },
        { id: 'puj-003', name: 'Cotton Wicks', category: 'Puja', defaultWeight: 0, defaultUnits: 1 },
        { id: 'puj-004', name: 'Ghee (for diya)', category: 'Puja', defaultWeight: 0.2, defaultUnits: 1 },
        { id: 'puj-005', name: 'Dhoop Sticks / Cones', category: 'Puja', defaultWeight: 0, defaultUnits: 1 },
        { id: 'puj-006', name: 'Roli / Kumkum', category: 'Puja', defaultWeight: 0.05, defaultUnits: 1 },
        { id: 'puj-007', name: 'Chandan Powder / Paste', category: 'Puja', defaultWeight: 0.05, defaultUnits: 1 },
        { id: 'puj-008', name: 'Matchbox', category: 'Puja', defaultWeight: 0, defaultUnits: 1 }
    ],

    // Initialize storage
    init() {
        const data = this.getData();
        
        // First time setup
        if (!data) {
            this.setData({
                version: this.APP_VERSION,
                masterList: this.DEFAULT_MASTER_LIST,
                history: [],
                settings: {
                    lastBackupDate: null,
                    backupReminderInterval: this.BACKUP_REMINDER_DAYS
                }
            });
            return true;
        }

        // Version migration (future-proofing)
        if (data.version !== this.APP_VERSION) {
            this.migrateData(data);
        }

        return false;
    },

    // Get all data
    getData() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading storage:', error);
            return null;
        }
    },

    // Set all data
    setData(data) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error writing storage:', error);
            
            // Check if quota exceeded
            if (error.name === 'QuotaExceededError') {
                alert('Storage quota exceeded! Please export your data and clear history.');
            }
            return false;
        }
    },

    // Get Master List
    getMasterList() {
        const data = this.getData();
        return data ? data.masterList : [];
    },

    // Update Master List
    updateMasterList(masterList) {
        const data = this.getData();
        if (data) {
            data.masterList = masterList;
            return this.setData(data);
        }
        return false;
    },

    // Add item to Master List
    addMasterItem(item) {
        const data = this.getData();
        if (data) {
            // Generate unique ID
            item.id = this.generateId('item');
            // Ensure essential fields exist
            item.defaultWeight = item.defaultWeight || 0;
            item.defaultUnits = item.defaultUnits || 0;
            item.category = item.category || 'Uncategorized';
            
            data.masterList.push(item);
            return this.setData(data);
        }
        return false;
    },

    // Update Master List item
    updateMasterItem(id, updates) {
        const data = this.getData();
        if (data) {
            const index = data.masterList.findIndex(item => item.id === id);
            if (index !== -1) {
                data.masterList[index] = { ...data.masterList[index], ...updates };
                return this.setData(data);
            }
        }
        return false;
    },

    // Delete Master List item
    deleteMasterItem(id) {
        const data = this.getData();
        if (data) {
            data.masterList = data.masterList.filter(item => item.id !== id);
            return this.setData(data);
        }
        return false;
    },

    // Get History
    getHistory() {
        const data = this.getData();
        return data ? data.history : [];
    },

    // Add to History
    addToHistory(listItems) {
        const data = this.getData();
        if (data) {
            const historyItem = {
                id: this.generateId('history'),
                timestamp: new Date().toISOString(),
                items: listItems
            };

            // Add to beginning of array
            data.history.unshift(historyItem);

            // Keep only last MAX_HISTORY_ITEMS
            if (data.history.length > this.MAX_HISTORY_ITEMS) {
                data.history = data.history.slice(0, this.MAX_HISTORY_ITEMS);
            }

            return this.setData(data);
        }
        return false;
    },

    // Clear History
    clearHistory() {
        const data = this.getData();
        if (data) {
            data.history = [];
            return this.setData(data);
        }
        return false;
    },

    // Get Settings
    getSettings() {
        const data = this.getData();
        return data ? data.settings : null;
    },

    // Update Settings
    updateSettings(settings) {
        const data = this.getData();
        if (data) {
            data.settings = { ...data.settings, ...settings };
            return this.setData(data);
        }
        return false;
    },

    // Check if backup reminder needed
    needsBackupReminder() {
        const settings = this.getSettings();
        if (!settings || !settings.lastBackupDate) {
            return true;
        }

        const lastBackup = new Date(settings.lastBackupDate);
        const daysSinceBackup = Math.floor((Date.now() - lastBackup) / (1000 * 60 * 60 * 24));
        
        return daysSinceBackup >= settings.backupReminderInterval;
    },

    // Mark backup as done
    markBackupDone() {
        return this.updateSettings({
            lastBackupDate: new Date().toISOString()
        });
    },

    // Export all data as JSON
    exportData() {
        const data = this.getData();
        if (!data) return null;

        const exportData = {
            ...data,
            exportDate: new Date().toISOString(),
            appVersion: this.APP_VERSION
        };

        return JSON.stringify(exportData, null, 2);
    },

    // Import data from JSON
    importData(jsonString) {
        try {
            const importedData = JSON.parse(jsonString);

            // Validate structure
            if (!importedData.version || !importedData.masterList) {
                throw new Error('Invalid data format');
            }

            // Migrate if needed
            if (importedData.version !== this.APP_VERSION) {
                this.migrateData(importedData);
            }

            // Set imported data
            return this.setData(importedData);
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    },

    // Migrate data between versions
    migrateData(data) {
        // Example migration (for future versions)
        // if (data.version === '1.0.0' && this.APP_VERSION === '2.0.0') {
        //     // Perform migration
        // }

        // Update version
        data.version = this.APP_VERSION;
        this.setData(data);
    },

    // Check storage quota
    async checkStorageQuota() {
        if (navigator.storage && navigator.storage.estimate) {
            try {
                const estimate = await navigator.storage.estimate();
                const percentUsed = (estimate.usage / estimate.quota) * 100;
                
                return {
                    used: estimate.usage,
                    quota: estimate.quota,
                    percentUsed: percentUsed.toFixed(2),
                    needsWarning: percentUsed > 80
                };
            } catch (error) {
                console.error('Error checking storage:', error);
            }
        }
        return null;
    },

    // Get storage info (simplified)
    getStorageInfo() {
        const data = this.getData();
        if (!data) return null;

        const dataString = JSON.stringify(data);
        const bytes = new Blob([dataString]).size;
        const kb = (bytes / 1024).toFixed(2);

        return {
            masterListCount: data.masterList.length,
            historyCount: data.history.length,
            sizeKB: kb,
            sizeMB: (kb / 1024).toFixed(2)
        };
    },

    // Generate unique ID
    generateId(prefix = 'item') {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },

    // Reset to defaults (with confirmation)
    resetToDefaults() {
        const data = {
            version: this.APP_VERSION,
            masterList: this.DEFAULT_MASTER_LIST,
            history: [],
            settings: {
                lastBackupDate: null,
                backupReminderInterval: this.BACKUP_REMINDER_DAYS
            }
        };
        return this.setData(data);
    },

    // Export Master List only
    exportMasterList() {
        const masterList = this.getMasterList();
        return JSON.stringify(masterList, null, 2);
    },

    // Import Master List only
    importMasterList(jsonString) {
        try {
            const importedList = JSON.parse(jsonString);

            // Validate structure
            if (!Array.isArray(importedList)) {
                throw new Error('Invalid master list format');
            }

            // Validate each item has required fields
            const isValid = importedList.every(item => 
                item.name && item.category
            );

            if (!isValid) {
                throw new Error('Invalid item format in master list');
            }

            // Ensure all items have IDs
            const listWithIds = importedList.map(item => ({
                ...item,
                id: item.id || this.generateId('item')
            }));

            return this.updateMasterList(listWithIds);
        } catch (error) {
            console.error('Error importing master list:', error);
            return false;
        }
    }
};

// Initialize on load
StorageManager.init();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}