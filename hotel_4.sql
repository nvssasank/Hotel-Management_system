CREATE DATABASE hotel_management3;
USE hotel_management3;

CREATE TABLE IF NOT EXISTS HOTEL (
    Hotel_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100),
    Location VARCHAR(100),
    Star_Rating INT,
    Contact_Info VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS GUEST (
    Guest_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100),
    Email VARCHAR(100),
    Phone VARCHAR(20),
    Address VARCHAR(200),
    Nationality VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS FEEDBACK (
    Feedback_ID INT AUTO_INCREMENT PRIMARY KEY,
    Rating INT,
    Comments TEXT,
    Feedback_Date DATE,
    Guest_ID INT,
    Hotel_ID INT,
    FOREIGN KEY (Guest_ID) REFERENCES GUEST(Guest_ID),
    FOREIGN KEY (Hotel_ID) REFERENCES HOTEL(Hotel_ID)
);

CREATE TABLE IF NOT EXISTS ROOM (
    Room_ID INT AUTO_INCREMENT PRIMARY KEY,
    Room_Type VARCHAR(50),
    Room_number INT,
    Price FLOAT,
    Status VARCHAR(50),
    Capacity INT,
    Hotel_ID INT,
    FOREIGN KEY (Hotel_ID) REFERENCES HOTEL(Hotel_ID)
);

CREATE TABLE IF NOT EXISTS SERVICE (
    Service_ID INT AUTO_INCREMENT PRIMARY KEY,
    Service_Name VARCHAR(100),
    Price FLOAT
);

CREATE TABLE IF NOT EXISTS BOOKING (
    Booking_ID INT AUTO_INCREMENT PRIMARY KEY,
    Check_In_Date DATE,
    Check_Out_Date DATE,
    Status VARCHAR(50),
    Guest_ID INT,
    Room_ID INT,
    FOREIGN KEY (Guest_ID) REFERENCES GUEST(Guest_ID),
    FOREIGN KEY (Room_ID) REFERENCES ROOM(Room_ID)
);

CREATE TABLE IF NOT EXISTS BOOKING_DETAILS (
    Booking_Detail_ID INT AUTO_INCREMENT PRIMARY KEY,
    Booking_ID INT,
    Number_of_Nights FLOAT,
    Price FLOAT,
    FOREIGN KEY (Booking_ID) REFERENCES BOOKING(Booking_ID)
);

CREATE TABLE IF NOT EXISTS GUEST_SERVICE (
    Guest_Service_ID INT AUTO_INCREMENT PRIMARY KEY,
    Date_Availed DATE,
    Charge FLOAT,
    Guest_ID INT,
    Service_ID INT,
    FOREIGN KEY (Guest_ID) REFERENCES GUEST(Guest_ID),
    FOREIGN KEY (Service_ID) REFERENCES SERVICE(Service_ID)
);

CREATE TABLE IF NOT EXISTS PAYMENT (
    Payment_ID INT AUTO_INCREMENT PRIMARY KEY,
    Amount FLOAT,
    Payment_Date DATE,
    Payment_Method VARCHAR(50),
    Status VARCHAR(50),
    Booking_ID INT,
    FOREIGN KEY (Booking_ID) REFERENCES BOOKING(Booking_ID)
);

CREATE TABLE IF NOT EXISTS RESTAURANT (
    Restaurant_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100),
    Cuisine_Type VARCHAR(50),
    Opening_Hours VARCHAR(100),
    Hotel_ID INT,
    FOREIGN KEY (Hotel_ID) REFERENCES HOTEL(Hotel_ID)
);

CREATE TABLE IF NOT EXISTS ORDER_TABLE (
    Order_ID INT AUTO_INCREMENT PRIMARY KEY,
    Order_Date DATE,
    Total_Amount FLOAT,
    Guest_ID INT,
    Restaurant_ID INT,
    FOREIGN KEY (Guest_ID) REFERENCES GUEST(Guest_ID),
    FOREIGN KEY (Restaurant_ID) REFERENCES RESTAURANT(Restaurant_ID)
);

CREATE TABLE IF NOT EXISTS MENUITEM (
    Menu_Item_ID INT AUTO_INCREMENT PRIMARY KEY,
    Item_Name VARCHAR(100),
    Price FLOAT,
    Category VARCHAR(50),
    Restaurant_ID INT,
    FOREIGN KEY (Restaurant_ID) REFERENCES RESTAURANT(Restaurant_ID)
);

CREATE TABLE IF NOT EXISTS ORDER_DETAILS (
    Order_Detail_ID INT AUTO_INCREMENT PRIMARY KEY,
    Quantity INT,
    Price FLOAT,
    Order_ID INT,
    Menu_Item_ID INT,
    FOREIGN KEY (Order_ID) REFERENCES ORDER_TABLE(Order_ID),
    FOREIGN KEY (Menu_Item_ID) REFERENCES MENUITEM(Menu_Item_ID)
);

CREATE TABLE IF NOT EXISTS EVENT (
    Event_ID INT AUTO_INCREMENT PRIMARY KEY,
    Event_Name VARCHAR(100),
    Event_Date DATE,
    Location VARCHAR(100),
    Capacity INT,
    Hotel_ID INT,
    FOREIGN KEY (Hotel_ID) REFERENCES HOTEL(Hotel_ID)
);

CREATE TABLE IF NOT EXISTS STAFF (
    Staff_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100),
    Role VARCHAR(50),
    Salary FLOAT,
    Contact VARCHAR(50),
    Hotel_ID INT,
    FOREIGN KEY (Hotel_ID) REFERENCES HOTEL(Hotel_ID)
);

CREATE TABLE IF NOT EXISTS INVENTORY (
    Inventory_ID INT AUTO_INCREMENT PRIMARY KEY,
    Item_Name VARCHAR(100),
    Quantity_Available INT,
    Hotel_ID INT,
    FOREIGN KEY (Hotel_ID) REFERENCES HOTEL(Hotel_ID)
);

CREATE TABLE IF NOT EXISTS SUPPLIER (
    Supplier_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100),
    Contact_Info VARCHAR(100),
    Item_Supplied VARCHAR(100),
    Inventory_ID INT,
    FOREIGN KEY (Inventory_ID) REFERENCES INVENTORY(Inventory_ID)
);

CREATE TABLE IF NOT EXISTS EMPLOYEE_SHIFT (
    Shift_ID INT AUTO_INCREMENT PRIMARY KEY,
    Shift_Start DATETIME,
    Shift_End DATETIME,
    Shift_Type VARCHAR(50),
    Staff_ID INT,
    FOREIGN KEY (Staff_ID) REFERENCES STAFF(Staff_ID)
);

CREATE TABLE IF NOT EXISTS CLEANING_SCHEDULE (
    Housekeeping_ID INT AUTO_INCREMENT PRIMARY KEY,
    Cleaning_Status VARCHAR(50),
    Last_Cleaned_Date DATE,
    Staff_ID INT,
    Room_ID INT,
    FOREIGN KEY (Staff_ID) REFERENCES STAFF(Staff_ID),
    FOREIGN KEY (Room_ID) REFERENCES ROOM(Room_ID)
);

CREATE TABLE IF NOT EXISTS RECEPTION (
    Reception_ID INT AUTO_INCREMENT PRIMARY KEY,
    Shift_Time DATETIME NOT NULL,
    Desk_Number INT NOT NULL,
    Staff_ID INT NOT NULL,
    FOREIGN KEY (Staff_ID) REFERENCES STAFF(Staff_ID)
);

-- Sample data for HOTEL table
INSERT INTO HOTEL (Name, Location, Star_Rating, Contact_Info) VALUES
('Grand Plaza', 'New York', 5, '+1-212-555-1234'),
('Seaside Resort', 'Miami', 4, '+1-305-555-6789'),
('Mountain View Lodge', 'Denver', 3, '+1-303-555-4321'),
('City Central Hotel', 'Chicago', 4, '+1-312-555-9876');

-- Sample data for GUEST table
INSERT INTO GUEST (Name, Email, Phone, Address, Nationality) VALUES
('John Smith', 'john.smith@email.com', '+1-555-123-4567', '123 Main St, Boston, MA', 'USA'),
('Maria Garcia', 'maria.garcia@email.com', '+34-555-234-5678', '45 Calle Real, Madrid', 'Spain'),
('Hiroshi Tanaka', 'hiroshi.tanaka@email.com', '+81-555-345-6789', '67 Sakura Ave, Tokyo', 'Japan'),
('Emma Wilson', 'emma.wilson@email.com', '+44-555-456-7890', '89 Oxford St, London', 'UK');

-- Sample data for ROOM table
INSERT INTO ROOM (Room_Type, Room_number, Price, Status, Capacity, Hotel_ID) VALUES
('Deluxe', 101, 250.00, 'Available', 2, 1),
('Suite', 201, 400.00, 'Occupied', 4, 1),
('Standard', 102, 150.00, 'Available', 2, 2),
('Presidential Suite', 301, 800.00, 'Available', 6, 3);

-- Sample data for SERVICE table
INSERT INTO SERVICE (Service_Name, Price) VALUES
('Room Service', 25.00),
('Spa Treatment', 120.00),
('Airport Transfer', 50.00),
('Laundry Service', 35.00);

-- Sample data for BOOKING table
INSERT INTO BOOKING (Check_In_Date, Check_Out_Date, Status, Guest_ID, Room_ID) VALUES
('2025-04-10', '2025-04-15', 'Confirmed', 1, 2),
('2025-04-12', '2025-04-18', 'Confirmed', 2, 3),
('2025-04-15', '2025-04-20', 'Pending', 3, 4),
('2025-04-20', '2025-04-25', 'Confirmed', 4, 1);

-- Sample data for BOOKING_DETAILS table
INSERT INTO BOOKING_DETAILS (Booking_ID, Number_of_Nights, Price) VALUES
(1, 5, 2000.00),
(2, 6, 900.00),
(3, 5, 4000.00),
(4, 5, 1250.00);

-- Sample data for FEEDBACK table
INSERT INTO FEEDBACK (Rating, Comments, Feedback_Date, Guest_ID, Hotel_ID) VALUES
(5, 'Excellent service and facilities', '2025-03-20', 1, 1),
(4, 'Great location and friendly staff', '2025-03-22', 2, 2),
(3, 'Room was clean but service was slow', '2025-03-25', 3, 3),
(5, 'Exceptional experience, will return', '2025-03-28', 4, 4);

-- Sample data for GUEST_SERVICE table
INSERT INTO GUEST_SERVICE (Date_Availed, Charge, Guest_ID, Service_ID) VALUES
('2025-04-12', 25.00, 1, 1),
('2025-04-13', 120.00, 2, 2),
('2025-04-16', 50.00, 3, 3),
('2025-04-21', 35.00, 4, 4);

-- Sample data for PAYMENT table
INSERT INTO PAYMENT (Amount, Payment_Date, Payment_Method, Status, Booking_ID) VALUES
(2000.00, '2025-04-08', 'Credit Card', 'Completed', 1),
(450.00, '2025-04-10', 'PayPal', 'Partial', 2),
(4000.00, '2025-04-13', 'Bank Transfer', 'Completed', 3),
(625.00, '2025-04-18', 'Credit Card', 'Partial', 4);

-- Sample data for RESTAURANT table
INSERT INTO RESTAURANT (Name, Cuisine_Type, Opening_Hours, Hotel_ID) VALUES
('The Grand Bistro', 'French', '7:00-23:00', 1),
('Seaside Grill', 'Seafood', '12:00-22:00', 2),
('Alpine Dining', 'Continental', '6:30-22:30', 3),
('Chicago Steakhouse', 'American', '17:00-23:00', 4);

-- Sample data for ORDER_TABLE table
INSERT INTO ORDER_TABLE (Order_Date, Total_Amount, Guest_ID, Restaurant_ID) VALUES
('2025-04-12', 120.50, 1, 1),
('2025-04-14', 85.75, 2, 2),
('2025-04-17', 175.25, 3, 3),
('2025-04-22', 200.00, 4, 4);

-- Sample data for MENUITEM table
INSERT INTO MENUITEM (Item_Name, Price, Category, Restaurant_ID) VALUES
('Coq au Vin', 32.50, 'Main Course', 1),
('Grilled Lobster', 45.00, 'Seafood', 2),
('Wiener Schnitzel', 28.75, 'Main Course', 3),
('Ribeye Steak', 52.00, 'Main Course', 4);

-- Sample data for ORDER_DETAILS table
INSERT INTO ORDER_DETAILS (Quantity, Price, Order_ID, Menu_Item_ID) VALUES
(2, 65.00, 1, 1),
(1, 45.00, 2, 2),
(3, 86.25, 3, 3),
(2, 104.00, 4, 4);

-- Sample data for EVENT table
INSERT INTO EVENT (Event_Name, Event_Date, Location, Capacity, Hotel_ID) VALUES
('Annual Conference', '2025-05-15', 'Grand Ballroom', 200, 1),
('Beach Wedding', '2025-06-20', 'Seaside Garden', 100, 2),
('Corporate Retreat', '2025-07-10', 'Summit Hall', 50, 3),
('Charity Gala', '2025-08-05', 'Chicago Ballroom', 150, 4);

-- Sample data for STAFF table
INSERT INTO STAFF (Name, Role, Salary, Contact, Hotel_ID) VALUES
('Robert Chen', 'Manager', 75000.00, '+1-212-555-1111', 1),
('Sofia Rodriguez', 'Receptionist', 45000.00, '+1-305-555-2222', 2),
('David Kim', 'Chef', 60000.00, '+1-303-555-3333', 3),
('Lisa Johnson', 'Housekeeper', 40000.00, '+1-312-555-4444', 4);

-- Sample data for INVENTORY table
INSERT INTO INVENTORY (Item_Name, Quantity_Available, Hotel_ID) VALUES
('Towels', 500, 1),
('Toiletries', 1000, 2),
('Bed Sheets', 300, 3),
('Coffee Supplies', 200, 4);

-- Sample data for SUPPLIER table
INSERT INTO SUPPLIER (Name, Contact_Info, Item_Supplied, Inventory_ID) VALUES
('Luxury Linens', '+1-800-555-1111', 'Towels and Bed Sheets', 1),
('CleanCo', '+1-800-555-2222', 'Toiletries and Cleaning Supplies', 2),
('Comfort Bedding', '+1-800-555-3333', 'Pillows and Mattresses', 3),
('Gourmet Supplies', '+1-800-555-4444', 'Coffee and Tea', 4);

-- Sample data for EMPLOYEE_SHIFT table
INSERT INTO EMPLOYEE_SHIFT (Shift_Start, Shift_End, Shift_Type, Staff_ID) VALUES
('2025-04-07 08:00:00', '2025-04-07 16:00:00', 'Morning', 1),
('2025-04-07 16:00:00', '2025-04-08 00:00:00', 'Evening', 2),
('2025-04-07 08:00:00', '2025-04-07 16:00:00', 'Morning', 3),
('2025-04-07 00:00:00', '2025-04-07 08:00:00', 'Night', 4);

-- Sample data for CLEANING_SCHEDULE table
INSERT INTO CLEANING_SCHEDULE (Cleaning_Status, Last_Cleaned_Date, Staff_ID, Room_ID) VALUES
('Completed', '2025-04-06', 4, 1),
('Pending', '2025-04-05', 4, 2),
('Completed', '2025-04-07', 4, 3),
('Scheduled', '2025-04-08', 4, 4);

-- Sample data for RECEPTION table
INSERT INTO RECEPTION (Shift_Time, Desk_Number, Staff_ID) VALUES
('2025-04-07 08:00:00', 1, 2),
('2025-04-07 16:00:00', 2, 2),
('2025-04-08 08:00:00', 1, 2),
('2025-04-08 16:00:00', 2, 2);

-- Additional 6 records for HOTEL table
INSERT INTO HOTEL (Name, Location, Star_Rating, Contact_Info) VALUES
('Royal Palace', 'London', 5, '+44-20-5555-1234'),
('Sunset Bay Resort', 'Los Angeles', 4, '+1-213-555-6789'),
('Alpine Chalet', 'Zurich', 5, '+41-44-555-7890'),
('Golden Sands Hotel', 'Dubai', 5, '+971-4-555-8901'),
('Harbor View Inn', 'Sydney', 4, '+61-2-5555-9012'),
('Maple Leaf Lodge', 'Toronto', 3, '+1-416-555-0123');

-- Additional 6 records for GUEST table
INSERT INTO GUEST (Name, Email, Phone, Address, Nationality) VALUES
('Sarah Chen', 'sarah.chen@email.com', '+86-555-567-8901', '123 Nanjing Road, Shanghai', 'China'),
('Carlos Mendez', 'carlos.mendez@email.com', '+52-555-678-9012', '456 Reforma Ave, Mexico City', 'Mexico'),
('Priya Patel', 'priya.patel@email.com', '+91-555-789-0123', '789 MG Road, Mumbai', 'India'),
('Ahmed Hassan', 'ahmed.hassan@email.com', '+20-555-890-1234', '101 Al Tahrir Square, Cairo', 'Egypt'),
('Olga Ivanova', 'olga.ivanova@email.com', '+7-555-901-2345', '202 Nevsky Prospect, St. Petersburg', 'Russia'),
('Klaus Mueller', 'klaus.mueller@email.com', '+49-555-012-3456', '303 Unter den Linden, Berlin', 'Germany');

-- Additional 6 records for ROOM table
INSERT INTO ROOM (Room_Type, Room_number, Price, Status, Capacity, Hotel_ID) VALUES
('Executive', 401, 350.00, 'Available', 2, 5),
('Family Suite', 501, 450.00, 'Occupied', 5, 6),
('Ocean View', 601, 275.00, 'Available', 2, 7),
('Penthouse', 701, 1200.00, 'Available', 8, 8),
('Business', 801, 225.00, 'Occupied', 1, 9),
('Garden View', 901, 180.00, 'Available', 2, 10);

-- Additional 6 records for SERVICE table
INSERT INTO SERVICE (Service_Name, Price) VALUES
('Concierge Service', 0.00),
('Child Care', 40.00),
('Business Center', 30.00),
('Guided Tour', 75.00),
('Fitness Training', 60.00),
('Valet Parking', 25.00);

-- Additional 6 records for BOOKING table
INSERT INTO BOOKING (Check_In_Date, Check_Out_Date, Status, Guest_ID, Room_ID) VALUES
('2025-04-22', '2025-04-26', 'Confirmed', 5, 5),
('2025-04-25', '2025-05-02', 'Confirmed', 6, 6),
('2025-05-01', '2025-05-07', 'Confirmed', 7, 7),
('2025-05-05', '2025-05-10', 'Pending', 8, 8),
('2025-05-10', '2025-05-15', 'Confirmed', 9, 9),
('2025-05-15', '2025-05-20', 'Pending', 10, 10);

-- Additional 6 records for BOOKING_DETAILS table
INSERT INTO BOOKING_DETAILS (Booking_ID, Number_of_Nights, Price) VALUES
(5, 4, 1400.00),
(6, 7, 3150.00),
(7, 6, 1650.00),
(8, 5, 6000.00),
(9, 5, 1125.00),
(10, 5, 900.00);

-- Additional 6 records for FEEDBACK table
INSERT INTO FEEDBACK (Rating, Comments, Feedback_Date, Guest_ID, Hotel_ID) VALUES
(4, 'Beautiful hotel with excellent amenities', '2025-04-01', 5, 5),
(5, 'Fantastic service and perfect location', '2025-04-03', 6, 6),
(3, 'Good value but rooms need updating', '2025-04-05', 7, 7),
(5, 'Luxurious experience with impeccable service', '2025-04-07', 8, 8),
(4, 'Great business hotel with all needed facilities', '2025-04-09', 9, 9),
(3, 'Pleasant stay but had issues with noise', '2025-04-11', 10, 10);

-- Additional 6 records for GUEST_SERVICE table
INSERT INTO GUEST_SERVICE (Date_Availed, Charge, Guest_ID, Service_ID) VALUES
('2025-04-23', 0.00, 5, 5),
('2025-04-27', 40.00, 6, 6),
('2025-05-02', 30.00, 7, 7),
('2025-05-06', 75.00, 8, 8),
('2025-05-12', 60.00, 9, 9),
('2025-05-16', 25.00, 10, 10);

-- Additional 6 records for PAYMENT table
INSERT INTO PAYMENT (Amount, Payment_Date, Payment_Method, Status, Booking_ID) VALUES
(1400.00, '2025-04-20', 'Credit Card', 'Completed', 5),
(1575.00, '2025-04-23', 'Bank Transfer', 'Partial', 6),
(1650.00, '2025-04-28', 'PayPal', 'Completed', 7),
(3000.00, '2025-05-03', 'Credit Card', 'Partial', 8),
(1125.00, '2025-05-08', 'Credit Card', 'Completed', 9),
(450.00, '2025-05-13', 'Cash', 'Partial', 10);

-- Additional 6 records for RESTAURANT table
INSERT INTO RESTAURANT (Name, Cuisine_Type, Opening_Hours, Hotel_ID) VALUES
('The Thames View', 'British', '6:30-22:00', 5),
('Pacific Fusion', 'Asian Fusion', '11:00-23:00', 6),
('Alphorn', 'Swiss', '7:00-22:00', 7),
('Arabian Nights', 'Middle Eastern', '12:00-00:00', 8),
('Harbor Seafood', 'Australian', '6:00-22:00', 9),
('Maple Syrup', 'Canadian', '6:30-21:30', 10);

-- Additional 6 records for ORDER_TABLE table
INSERT INTO ORDER_TABLE (Order_Date, Total_Amount, Guest_ID, Restaurant_ID) VALUES
('2025-04-23', 150.25, 5, 5),
('2025-04-28', 95.50, 6, 6),
('2025-05-03', 180.00, 7, 7),
('2025-05-07', 220.75, 8, 8),
('2025-05-13', 145.50, 9, 9),
('2025-05-17', 125.25, 10, 10);

-- Additional 6 records for MENUITEM table
INSERT INTO MENUITEM (Item_Name, Price, Category, Restaurant_ID) VALUES
('Fish and Chips', 24.50, 'Main Course', 5),
('Szechuan Salmon', 36.75, 'Main Course', 6),
('Cheese Fondue', 42.00, 'Appetizer', 7),
('Mixed Grill Platter', 65.50, 'Main Course', 8),
('Barramundi Fillet', 38.75, 'Seafood', 9),
('Maple Glazed Salmon', 32.25, 'Main Course', 10);

-- Additional 6 records for ORDER_DETAILS table
INSERT INTO ORDER_DETAILS (Quantity, Price, Order_ID, Menu_Item_ID) VALUES
(3, 73.50, 5, 5),
(2, 73.50, 6, 6),
(1, 42.00, 7, 7),
(2, 131.00, 8, 8),
(3, 116.25, 9, 9),
(2, 64.50, 10, 10);

-- Additional 6 records for EVENT table
INSERT INTO EVENT (Event_Name, Event_Date, Location, Capacity, Hotel_ID) VALUES
('Royal Wedding', '2025-09-10', 'Royal Ballroom', 250, 5),
('Film Festival Reception', '2025-09-25', 'Pacific Hall', 175, 6),
('Financial Summit', '2025-10-05', 'Alpine Conference Center', 120, 7),
('International Exhibition', '2025-10-20', 'Grand Exhibition Hall', 500, 8),
('Ocean Conservation Gala', '2025-11-10', 'Harbor Ballroom', 150, 9),
('Winter Festival', '2025-12-05', 'Maple Hall', 200, 10);

-- Additional 6 records for STAFF table
INSERT INTO STAFF (Name, Role, Salary, Contact, Hotel_ID) VALUES
('James Williams', 'Concierge', 52000.00, '+44-20-5555-5555', 5),
('Isabella Lopez', 'Event Coordinator', 58000.00, '+1-213-555-6666', 6),
('Thomas Muller', 'Head Chef', 72000.00, '+41-44-555-7777', 7),
('Fatima Al-Hassan', 'Guest Relations', 48000.00, '+971-4-555-8888', 8),
('Michael O\'Connor', 'Maintenance', 45000.00, '+61-2-5555-9999', 9),
('Jennifer Lee', 'Front Desk Supervisor', 50000.00, '+1-416-555-0000', 10);

-- Additional 6 records for INVENTORY table
INSERT INTO INVENTORY (Item_Name, Quantity_Available, Hotel_ID) VALUES
('Wine Glasses', 400, 5),
('Bath Robes', 250, 6),
('Slippers', 500, 7),
('Decorative Items', 150, 8),
('Pool Equipment', 75, 9),
('Cleaning Supplies', 350, 10);

-- Additional 6 records for SUPPLIER table
INSERT INTO SUPPLIER (Name, Contact_Info, Item_Supplied, Inventory_ID) VALUES
('European Glassware', '+44-800-555-5555', 'Wine Glasses and Tableware', 5),
('Luxury Comfort', '+1-800-555-6666', 'Bathrobes and Slippers', 6),
('Swiss Comfort', '+41-800-555-7777', 'Premium Guest Items', 7),
('Desert Decor', '+971-800-555-8888', 'Interior Decorations', 8),
('Aqua Solutions', '+61-800-555-9999', 'Pool and Spa Equipment', 9),
('EcoClean', '+1-800-555-0000', 'Eco-friendly Cleaning Products', 10);

-- Additional 6 records for EMPLOYEE_SHIFT table
INSERT INTO EMPLOYEE_SHIFT (Shift_Start, Shift_End, Shift_Type, Staff_ID) VALUES
('2025-04-08 08:00:00', '2025-04-08 16:00:00', 'Morning', 5),
('2025-04-08 16:00:00', '2025-04-09 00:00:00', 'Evening', 6),
('2025-04-08 08:00:00', '2025-04-08 16:00:00', 'Morning', 7),
('2025-04-08 00:00:00', '2025-04-08 08:00:00', 'Night', 8),
('2025-04-09 08:00:00', '2025-04-09 16:00:00', 'Morning', 9),
('2025-04-09 16:00:00', '2025-04-10 00:00:00', 'Evening', 10);

-- Additional 6 records for CLEANING_SCHEDULE table
INSERT INTO CLEANING_SCHEDULE (Cleaning_Status, Last_Cleaned_Date, Staff_ID, Room_ID) VALUES
('Completed', '2025-04-08', 9, 5),
('Scheduled', '2025-04-09', 9, 6),
('Pending', '2025-04-10', 9, 7),
('Completed', '2025-04-08', 9, 8),
('Scheduled', '2025-04-09', 9, 9),
('Pending', '2025-04-10', 9, 10);

-- Additional 6 records for RECEPTION table
INSERT INTO RECEPTION (Shift_Time, Desk_Number, Staff_ID) VALUES
('2025-04-09 08:00:00', 1, 10),
('2025-04-09 16:00:00', 2, 10),
('2025-04-10 08:00:00', 1, 10),
('2025-04-10 16:00:00', 2, 10),
('2025-04-11 08:00:00', 1, 10),
('2025-04-11 16:00:00', 2, 10);