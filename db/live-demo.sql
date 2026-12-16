-- Try these while the dashboard is open in your browser.
-- Run them one at a time in the MySQL command line client and watch the screen update within about 2 seconds.
USE petrol_pump_management;

-- 1. A new sale (appears in Sales, the Overview totals and "Latest sales")
INSERT INTO fuel_sales (branch_id, customer_id, employee_id, pump_id, shift_id, sale_date, total_amount)
VALUES (1, 3, 2, 1, 1, NOW(), 1500.00);

-- 2. Pay for that sale (appears in Payments and "Payments by method")
INSERT INTO payments (sale_id, payment_method, amount, payment_date, transaction_reference)
VALUES (LAST_INSERT_ID(), 'UPI', 1500.00, NOW(), 'UPI-KH-DEMO');

-- 3. Petrol tank at Kharghar drops by 15 litres (the bar on the Overview moves)
UPDATE fuel_tanks SET current_stock = current_stock - 15 WHERE tank_id = 1;

-- 4. Make a tank run low (bar turns red below 25%)
UPDATE fuel_tanks SET current_stock = 3000 WHERE tank_id = 3;

-- 5. Close the pending maintenance job
UPDATE maintenance SET maintenance_status = 'Completed' WHERE maintenance_id = 3;

-- 6. Take a pump out of service
UPDATE fuel_pumps SET pump_status = 'Inactive' WHERE pump_id = 2;

-- To undo the demo changes:
-- UPDATE fuel_tanks SET current_stock = 15000 WHERE tank_id = 1;
-- UPDATE fuel_tanks SET current_stock = 14000 WHERE tank_id = 3;
-- UPDATE maintenance SET maintenance_status = 'Pending' WHERE maintenance_id = 3;
-- UPDATE fuel_pumps SET pump_status = 'Active' WHERE pump_id = 2;
-- DELETE FROM payments WHERE transaction_reference = 'UPI-KH-DEMO';
-- DELETE FROM fuel_sales WHERE sale_id > 6;
