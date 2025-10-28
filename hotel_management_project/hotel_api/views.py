from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import (
    Hotel, Guest, Feedback, Room, Service, Booking, BookingDetails,
    GuestService, Payment, Restaurant, Order, MenuItem, OrderDetails,
    Event, Staff, Inventory, Supplier, EmployeeShift, CleaningSchedule, Reception
)
from .serializers import (
    HotelSerializer, GuestSerializer, FeedbackSerializer, RoomSerializer,
    ServiceSerializer, BookingSerializer, BookingDetailsSerializer,
    GuestServiceSerializer, PaymentSerializer, RestaurantSerializer,
    OrderSerializer, MenuItemSerializer, OrderDetailsSerializer,
    EventSerializer, StaffSerializer, InventorySerializer,
    SupplierSerializer, EmployeeShiftSerializer, CleaningScheduleSerializer,
    ReceptionSerializer, HotelDetailSerializer, GuestDetailSerializer,
    BookingDetailSerializer, RoomDetailSerializer, RestaurantDetailSerializer,
    OrderDetailSerializer, StaffDetailSerializer
)


class HotelViewSet(viewsets.ModelViewSet):
    queryset = Hotel.objects.all()
    serializer_class = HotelSerializer

    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        hotel = self.get_object()
        serializer = HotelDetailSerializer(hotel)
        return Response(serializer.data)


class GuestViewSet(viewsets.ModelViewSet):
    queryset = Guest.objects.all()
    serializer_class = GuestSerializer

    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        guest = self.get_object()
        serializer = GuestDetailSerializer(guest)
        return Response(serializer.data)


class FeedbackViewSet(viewsets.ModelViewSet):
    queryset = Feedback.objects.all()
    serializer_class = FeedbackSerializer


class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer

    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        room = self.get_object()
        serializer = RoomDetailSerializer(room)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def available(self, request):
        rooms = Room.objects.filter(status='available')
        serializer = RoomSerializer(rooms, many=True)
        return Response(serializer.data)


class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer


class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer

    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        booking = self.get_object()
        serializer = BookingDetailSerializer(booking)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def active(self, request):
        bookings = Booking.objects.filter(status__in=['confirmed', 'pending'])
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)


class BookingDetailsViewSet(viewsets.ModelViewSet):
    queryset = BookingDetails.objects.all()
    serializer_class = BookingDetailsSerializer


class GuestServiceViewSet(viewsets.ModelViewSet):
    queryset = GuestService.objects.all()
    serializer_class = GuestServiceSerializer


# class PaymentViewSet(viewsets.ModelViewSet):
#     queryset = Payment.objects.all()
#     serializer_class = PaymentSerializer
class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Get validated data
        validated_data = serializer.validated_data
        
        # Save the payment
        payment = serializer.save()
        
        # If payment status is completed, delete the associated booking
        if validated_data.get('status') == 'completed':
            booking_id = validated_data.get('booking').booking_id
            try:
                booking = Booking.objects.get(booking_id=booking_id)
                booking.delete()
            except Booking.DoesNotExist:
                # Booking already deleted, just log
                pass
            except Exception as e:
                # Log the error but don't fail the payment creation
                print(f"Error deleting booking {booking_id}: {str(e)}")
        
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        
        # Get previous and new status
        previous_status = instance.status
        new_status = serializer.validated_data.get('status')
        
        # Save the payment
        payment = serializer.save()
        
        # If payment status is changed to completed, delete the associated booking
        if previous_status != 'completed' and new_status == 'completed':
            booking_id = instance.booking.booking_id if instance.booking else None
            if booking_id:
                try:
                    booking = Booking.objects.get(booking_id=booking_id)
                    booking.delete()
                except Booking.DoesNotExist:
                    # Booking already deleted, just log
                    pass
                except Exception as e:
                    # Log the error but don't fail the payment update
                    print(f"Error deleting booking {booking_id}: {str(e)}")
        
        return Response(serializer.data)


class RestaurantViewSet(viewsets.ModelViewSet):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer

    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        restaurant = self.get_object()
        serializer = RestaurantDetailSerializer(restaurant)
        return Response(serializer.data)


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        order = self.get_object()
        serializer = OrderDetailSerializer(order)
        return Response(serializer.data)


class MenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer

    @action(detail=False, methods=['get'])
    def by_restaurant(self, request):
        restaurant_id = request.query_params.get('restaurant_id', None)
        if restaurant_id:
            menu_items = MenuItem.objects.filter(restaurant_id=restaurant_id)
            serializer = MenuItemSerializer(menu_items, many=True)
            return Response(serializer.data)
        return Response({"error": "Restaurant ID is required"}, status=400)


class OrderDetailsViewSet(viewsets.ModelViewSet):
    queryset = OrderDetails.objects.all()
    serializer_class = OrderDetailsSerializer


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.all()
    serializer_class = EventSerializer


class StaffViewSet(viewsets.ModelViewSet):
    queryset = Staff.objects.all()
    serializer_class = StaffSerializer

    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        staff = self.get_object()
        serializer = StaffDetailSerializer(staff)
        return Response(serializer.data)


class InventoryViewSet(viewsets.ModelViewSet):
    queryset = Inventory.objects.all()
    serializer_class = InventorySerializer


class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer


class EmployeeShiftViewSet(viewsets.ModelViewSet):
    queryset = EmployeeShift.objects.all()
    serializer_class = EmployeeShiftSerializer


class CleaningScheduleViewSet(viewsets.ModelViewSet):
    queryset = CleaningSchedule.objects.all()
    serializer_class = CleaningScheduleSerializer


class ReceptionViewSet(viewsets.ModelViewSet):
    queryset = Reception.objects.all()
    serializer_class = ReceptionSerializer