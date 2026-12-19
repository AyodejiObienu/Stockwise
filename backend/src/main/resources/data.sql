INSERT INTO devices (manufacturer, model, category)
SELECT 'Samsung', 'Galaxy A15', 'Smartphone'
    WHERE NOT EXISTS (SELECT 1 FROM devices WHERE model = 'Galaxy A15');

INSERT INTO devices (manufacturer, model, category)
SELECT 'Apple', 'iPhone 13', 'Smartphone'
    WHERE NOT EXISTS (SELECT 1 FROM devices WHERE model = 'iPhone 13');

INSERT INTO devices (manufacturer, model, category)
SELECT 'HP', 'Pavilion 15', 'Laptop'
    WHERE NOT EXISTS (SELECT 1 FROM devices WHERE model = 'Pavilion 15');

INSERT INTO devices (manufacturer, model, category)
SELECT 'LG', 'OLED55C1', 'Television'
    WHERE NOT EXISTS (SELECT 1 FROM devices WHERE model = 'OLED55C1');