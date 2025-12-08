INSERT INTO categories (name) VALUES ('Pizza'), ('Drinks'), ('Starters'), ('Mains'), ('Desserts');

INSERT INTO menu_items (name, description, price, category_id, image_url) VALUES
('Margherita', 'Tomato, mozzarella, basil', 8.5, 1, 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&h=300&fit=crop'),
('Pepperoni', 'Spicy salami pizza', 9.5, 1, 'https://images.unsplash.com/photo-1628840042765-356cda07f758?w=400&h=300&fit=crop'),
('Coke', 'Refreshing cola drink', 2.5, 2, 'https://images.unsplash.com/photo-1554866585-acbb73d1b0b0?w=400&h=300&fit=crop'),
('Caesar Salad', 'Crisp romaine with croutons', 12.0, 3, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'),
('Grilled Salmon', 'Fresh Atlantic salmon', 22.0, 4, 'https://images.unsplash.com/photo-1580822261290-991b38693d1b?w=400&h=300&fit=crop'),
('Pasta Carbonara', 'Classic Italian pasta', 14.0, 4, 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop'),
('Tiramisu', 'Italian dessert classic', 7.5, 5, 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=400&h=300&fit=crop'),
('Chocolate Cake', 'Rich chocolate layers', 6.5, 5, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop');
