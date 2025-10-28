from django.db import models


class Hotel(models.Model):
    hotel_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    location = models.CharField(max_length=100)
    star_rating = models.IntegerField()
    contact_info = models.CharField(max_length=100)

    def __str__(self):
        return f"{self.name} - {self.location}"
    class Meta:
        managed = False  # Django won't create/manage this table
        db_table = 'hotel'


class Guest(models.Model):
    guest_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    email = models.EmailField(max_length=100)
    phone = models.CharField(max_length=20)
    address = models.CharField(max_length=200)
    nationality = models.CharField(max_length=50)

    def __str__(self):
        return f"{self.name} - {self.email}"
    class Meta:
        managed = False  # Django won't create/manage this table
        db_table = 'guest'


class Feedback(models.Model):
    feedback_id = models.AutoField(primary_key=True)
    rating = models.IntegerField()
    comments = models.TextField()
    feedback_date = models.DateField()
    guest = models.ForeignKey(Guest, on_delete=models.CASCADE, related_name='feedbacks')
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='feedbacks')

    def __str__(self):
        return f"Feedback from {self.guest.name} - Rating: {self.rating}"
    class Meta:
        managed = False  # Django won't create/manage this table
        db_table = 'feedback'


class Room(models.Model):
    ROOM_TYPE_CHOICES = [
        ('ac','AC'),
        ('non-ac','Non-AC'),
    ]
    ROOM_STATUS_CHOICES = [
        ('available', 'Available'),
        ('occupied', 'Occupied'),
    ]
    
    room_id = models.AutoField(primary_key=True)
    room_type = models.CharField(max_length=50, choices=ROOM_TYPE_CHOICES)
    room_number = models.IntegerField()
    price = models.FloatField()
    status = models.CharField(max_length=50, choices=ROOM_STATUS_CHOICES)
    capacity = models.IntegerField()
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='rooms')

    def __str__(self):
        return f"Room {self.room_id} - {self.room_type} at {self.hotel.name}"
    class Meta:
        managed = False
        db_table = 'room'


class Service(models.Model):
    service_id = models.AutoField(primary_key=True)
    service_name = models.CharField(max_length=100)
    price = models.FloatField()

    def __str__(self):
        return f"{self.service_name} - ${self.price}"
    class Meta:
        managed = False
        db_table = 'service'


class Booking(models.Model):
    BOOKING_STATUS_CHOICES = [
        ('confirmed', 'Confirmed'),
        ('pending', 'Pending'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    ]
    
    booking_id = models.AutoField(primary_key=True)
    check_in_date = models.DateField()
    check_out_date = models.DateField()
    status = models.CharField(max_length=50, choices=BOOKING_STATUS_CHOICES)
    guest = models.ForeignKey(Guest, on_delete=models.CASCADE, related_name='bookings')
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='bookings')

    def __str__(self):
        return f"Booking {self.booking_id} - {self.guest.name} - {self.check_in_date} to {self.check_out_date}"
    class Meta:
        managed = False
        db_table = 'booking'


class BookingDetails(models.Model):
    booking_detail_id = models.AutoField(primary_key=True)
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name='details')
    number_of_nights = models.FloatField()
    price = models.FloatField()

    def __str__(self):
        return f"Details for Booking {self.booking.booking_id} - {self.number_of_nights} nights"
    class Meta:
        managed = False
        db_table = 'booking_details'


class GuestService(models.Model):
    guest_service_id = models.AutoField(primary_key=True)
    date_availed = models.DateField()
    charge = models.FloatField()
    guest = models.ForeignKey(Guest, on_delete=models.CASCADE, related_name='services')
    service = models.ForeignKey(Service, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.guest.name} - {self.service.service_name} on {self.date_availed}"
    class Meta:
        managed = False
        db_table = 'guest_service'


class Payment(models.Model):
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]
    
    payment_id = models.AutoField(primary_key=True)
    amount = models.FloatField()
    payment_date = models.DateField()
    payment_method = models.CharField(max_length=50)
    status = models.CharField(max_length=50, choices=PAYMENT_STATUS_CHOICES)
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='payments')

    def __str__(self):
        return f"Payment {self.payment_id} for Booking {self.booking.booking_id} - ${self.amount}"
    class Meta:
        managed = False
        db_table = 'payment'


class Restaurant(models.Model):
    restaurant_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    cuisine_type = models.CharField(max_length=50)
    opening_hours = models.CharField(max_length=100)
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='restaurants')

    def __str__(self):
        return f"{self.name} - {self.cuisine_type} at {self.hotel.name}"
    class Meta:
        managed = False
        db_table = 'restaurant'


class Order(models.Model):
    order_id = models.AutoField(primary_key=True)
    order_date = models.DateField()
    total_amount = models.FloatField()
    guest = models.ForeignKey(Guest, on_delete=models.CASCADE, related_name='orders')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='orders')

    def __str__(self):
        return f"Order {self.order_id} - {self.guest.name} at {self.restaurant.name}"

    class Meta:
        managed = False
        db_table = 'order_table'  # Mapping to SQL table name


class MenuItem(models.Model):
    menu_item_id = models.AutoField(primary_key=True)
    item_name = models.CharField(max_length=100)
    price = models.FloatField()
    category = models.CharField(max_length=50)
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='menu_items')

    def __str__(self):
        return f"{self.item_name} - ${self.price} at {self.restaurant.name}"
    class Meta:
        managed = False
        db_table = 'menuitem'
    


class OrderDetails(models.Model):
    order_detail_id = models.AutoField(primary_key=True)
    quantity = models.IntegerField()
    price = models.FloatField()
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='details')
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.quantity} x {self.menu_item.item_name} for Order {self.order.order_id}"
    class Meta:
        managed = False
        db_table = 'order_details'


class Event(models.Model):
    event_id = models.AutoField(primary_key=True)
    event_name = models.CharField(max_length=100)
    event_date = models.DateField()
    location = models.CharField(max_length=100)
    capacity = models.IntegerField()
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='events')

    def __str__(self):
        return f"{self.event_name} on {self.event_date} at {self.hotel.name}"
    class Meta:
        managed = False
        db_table = 'event'


class Staff(models.Model):
    staff_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    role = models.CharField(max_length=50)
    salary = models.FloatField()
    contact = models.CharField(max_length=50)
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='staff')

    def __str__(self):
        return f"{self.name} - {self.role} at {self.hotel.name}"
    class Meta:
        managed = False
        db_table = 'staff'


class Inventory(models.Model):
    inventory_id = models.AutoField(primary_key=True)
    item_name = models.CharField(max_length=100)
    quantity_available = models.IntegerField()
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='inventory_items')

    def __str__(self):
        return f"{self.item_name} - {self.quantity_available} available at {self.hotel.name}"
    class Meta:
        managed = False
        db_table = 'inventory'


class Supplier(models.Model):
    supplier_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    contact_info = models.CharField(max_length=100)
    item_supplied = models.CharField(max_length=100)
    inventory = models.ForeignKey(Inventory, on_delete=models.CASCADE, related_name='suppliers')

    def __str__(self):
        return f"{self.name} - Supplier of {self.item_supplied}"
    class Meta:
        managed = False
        db_table = 'supplier'


class EmployeeShift(models.Model):
    shift_id = models.AutoField(primary_key=True)
    shift_start = models.DateTimeField()  # Changed to DateTimeField for time accuracy
    shift_end = models.DateTimeField()    # Changed to DateTimeField for time accuracy
    shift_type = models.CharField(max_length=50)
    staff = models.ForeignKey(Staff, on_delete=models.CASCADE, related_name='shifts')

    def __str__(self):
        return f"{self.staff.name} - {self.shift_type} from {self.shift_start} to {self.shift_end}"
    class Meta:
        managed = False
        db_table = 'employee_shift'


class CleaningSchedule(models.Model):
    CLEANING_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('verified', 'Verified'),
    ]
    
    housekeeping_id = models.AutoField(primary_key=True)
    cleaning_status = models.CharField(max_length=50, choices=CLEANING_STATUS_CHOICES)
    last_cleaned_date = models.DateField()
    staff = models.ForeignKey(Staff, on_delete=models.CASCADE, related_name='cleaning_tasks')
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='cleaning_records')

    def __str__(self):
        return f"Room {self.room.room_id} - {self.cleaning_status} - Last cleaned: {self.last_cleaned_date}"
    class Meta:
        managed = False
        db_table = 'cleaning_schedule'


class Reception(models.Model):
    reception_id = models.AutoField(primary_key=True)
    shift_time = models.DateTimeField()  # Changed to DateTimeField for time accuracy
    desk_number = models.IntegerField()
    staff = models.ForeignKey(Staff, on_delete=models.CASCADE, related_name='reception_shifts')

    def __str__(self):
        return f"Desk {self.desk_number} - {self.staff.name} at {self.shift_time}"
    class Meta:
        managed = False
        db_table = 'reception'