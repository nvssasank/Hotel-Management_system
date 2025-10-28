from rest_framework import serializers
from .models import (
    Hotel, Guest, Feedback, Room, Service, Booking, BookingDetails,
    GuestService, Payment, Restaurant, Order, MenuItem, OrderDetails,
    Event, Staff, Inventory, Supplier, EmployeeShift, CleaningSchedule, Reception
)


class HotelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hotel
        fields = '__all__'


class GuestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Guest
        fields = '__all__'


class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = '__all__'


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = '__all__'


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = '__all__'


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'


class BookingDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingDetails
        fields = '__all__'


class GuestServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuestService
        fields = '__all__'


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'


class RestaurantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = '__all__'


class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = '__all__'


class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = '__all__'


class OrderDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderDetails
        fields = '__all__'


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = '__all__'


class StaffSerializer(serializers.ModelSerializer):
    class Meta:
        model = Staff
        fields = '__all__'


class InventorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Inventory
        fields = '__all__'


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = '__all__'


class EmployeeShiftSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmployeeShift
        fields = '__all__'


class CleaningScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = CleaningSchedule
        fields = '__all__'


class ReceptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reception
        fields = '__all__'


# Nested serializers for more detailed representations
class RoomDetailSerializer(serializers.ModelSerializer):
    hotel = HotelSerializer(read_only=True)
    
    class Meta:
        model = Room
        fields = '__all__'


class BookingDetailSerializer(serializers.ModelSerializer):
    guest = GuestSerializer(read_only=True)
    room = RoomSerializer(read_only=True)
    details = BookingDetailsSerializer(read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    
    class Meta:
        model = Booking
        fields = '__all__'


class RestaurantDetailSerializer(serializers.ModelSerializer):
    hotel = HotelSerializer(read_only=True)
    menu_items = MenuItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = Restaurant
        fields = '__all__'


class OrderDetailSerializer(serializers.ModelSerializer):
    guest = GuestSerializer(read_only=True)
    restaurant = RestaurantSerializer(read_only=True)
    details = OrderDetailsSerializer(many=True, read_only=True)
    
    class Meta:
        model = Order
        fields = '__all__'


class HotelDetailSerializer(serializers.ModelSerializer):
    rooms = RoomSerializer(many=True, read_only=True)
    restaurants = RestaurantSerializer(many=True, read_only=True)
    staff = StaffSerializer(many=True, read_only=True)
    events = EventSerializer(many=True, read_only=True)
    
    class Meta:
        model = Hotel
        fields = '__all__'


class GuestDetailSerializer(serializers.ModelSerializer):
    bookings = BookingSerializer(many=True, read_only=True)
    orders = OrderSerializer(many=True, read_only=True)
    feedbacks = FeedbackSerializer(many=True, read_only=True)
    services = GuestServiceSerializer(many=True, read_only=True)
    
    class Meta:
        model = Guest
        fields = '__all__'


class StaffDetailSerializer(serializers.ModelSerializer):
    hotel = HotelSerializer(read_only=True)
    shifts = EmployeeShiftSerializer(many=True, read_only=True)
    cleaning_tasks = CleaningScheduleSerializer(many=True, read_only=True)
    reception_shifts = ReceptionSerializer(many=True, read_only=True)
    
    class Meta:
        model = Staff
        fields = '__all__'