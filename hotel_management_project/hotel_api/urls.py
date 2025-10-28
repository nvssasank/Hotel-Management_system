from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    HotelViewSet, GuestViewSet, FeedbackViewSet, RoomViewSet,
    ServiceViewSet, BookingViewSet, BookingDetailsViewSet,
    GuestServiceViewSet, PaymentViewSet, RestaurantViewSet,
    OrderViewSet, MenuItemViewSet, OrderDetailsViewSet,
    EventViewSet, StaffViewSet, InventoryViewSet,
    SupplierViewSet, EmployeeShiftViewSet, CleaningScheduleViewSet,
    ReceptionViewSet
)

router = DefaultRouter()
router.register(r'hotels', HotelViewSet)
router.register(r'guests', GuestViewSet)
router.register(r'feedback', FeedbackViewSet)
router.register(r'rooms', RoomViewSet)
router.register(r'services', ServiceViewSet)
router.register(r'bookings', BookingViewSet)
router.register(r'booking-details', BookingDetailsViewSet)
router.register(r'guest-services', GuestServiceViewSet)
router.register(r'payments', PaymentViewSet)
router.register(r'restaurants', RestaurantViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'menu-items', MenuItemViewSet)
router.register(r'order-details', OrderDetailsViewSet)
router.register(r'events', EventViewSet)
router.register(r'staff', StaffViewSet)
router.register(r'inventory', InventoryViewSet)
router.register(r'suppliers', SupplierViewSet)
router.register(r'employee-shifts', EmployeeShiftViewSet)
router.register(r'cleaning-schedules', CleaningScheduleViewSet)
router.register(r'reception', ReceptionViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]