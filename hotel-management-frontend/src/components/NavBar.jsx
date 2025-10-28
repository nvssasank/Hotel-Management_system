import React, { useState, useEffect } from "react";
import {
  FaHotel,
  FaBed,
  FaUsers,
  FaMoneyBillWave,
  FaTachometerAlt,
  FaBars,
  FaTimes,
  FaChevronDown,
  FaChevronUp,
  FaConciergeBell,
  FaCalendarAlt,
  FaUtensils,
  FaCog,
  FaSignOutAlt,
  FaSearch,
  FaBell,
  FaUserCircle
} from "react-icons/fa";
import BookingManagement from "./Bookings/Booking";
import GuestManagement from "./Guests/Guest";
import HotelForm from "./Property_Management/Hotel";
import MenuItemManagement from "./Services/MenuItem";
import OrderDetailsManagement from "./Services/OrderDetails";
import OrderManagement1 from "./Services/OrderManagment";
import ReceptionManagement from "./Employee/Reception";
import RestaurantManagement from "./Services/Restaraunt";
import RoomManagement from "./Services/Room";
import StaffManagement from "./Employee/Staff";
import EmployeeShiftManagement from "./Employee/EmployeeShift";
import CleaningScheduleManagement from "./Property_Management/Cleaning";
import EventManagement from "./Services/Event";
import InventoryManagement from "./Property_Management/Inventory";
import SupplierManagement from "./Property_Management/Suppliers";
import ServiceManagement from "./Services/Sevice";
import FeedbackManagement from "./Guests/Feedback";
import GuestServiceManagement from "./Guests/GuestService";
import PaymentManagement from "./Financials/Payent";
import Dashboard from "./Dashboard";
import BookingDetails from "./Bookings/BookingDetails";
import HomePage from "./Homepage";

// Group menu items for collapsible categories
const menuItems = [
  {
    title: "HomePage",
    key: "homepage",
    icon: <FaTachometerAlt />,
  },
  {
    title: "Dashboard",
    key: "dashboard",
    icon: <FaTachometerAlt />,
  },
  {
    title: "Property Management",
    key: "property",
    icon: <FaHotel />,
    subItems: [
      { title: "Hotels List", key: "hotels" },
      { title: "Suppliers", key: "suppliers" },
      { title: "Inventory", key: "inventory" },
      { title: "Cleaning", key: "cleaning" },
    ]
  },
  {
    title: "Bookings",
    key: "bookings",
    icon: <FaCalendarAlt />,
    subItems: [
      { title: "Bookings", key: "bookings" },
      { title: "Bookings Details", key: "bookingsdetails" },
    ]
  },
  {
    title: "Guests",
    key: "guests",
    icon: <FaUsers />,
    subItems: [
      { title: "Guest List", key: "guests" },
      { title: "Guest Service", key: "guestservice" },
      { title: "Feedback", key: "feedback" },
    ]
  },
  {
    title: "Services",
    key: "services",
    icon: <FaConciergeBell />,
    subItems: [
      { title: "Menu Item", key: "menuitem" },
      { title: "Rooms Details", key: "rooms" },
      { title: "Restaurant", key: "resturant" },
      { title: "Orders", key: "orders" },
      { title: "Order Details", key: "orderdetails" },
      { title: "Event Details", key: "events" },
      { title: "Service Details", key: "service" },
    ]
  },
  {
    title: "Financials",
    key: "financials",
    icon: <FaMoneyBillWave />,
    subItems: [
      { title: "Payments", key: "payment" },
    ]
  },
  {
    title: "Employee",
    key: "settings",
    icon: <FaCog />,
    subItems: [
      { title: "Staff Management", key: "staff" },
      { title: "Reception Management", key: "reception" },
      { title: "Employee Shift", key: "employee" },
    ]
  },
];

const MenuItem = ({ item, onSelect, toggleSidebar, isExpanded, toggleExpand, activeComponent }) => {
  const isActive = activeComponent === item.key;
  const isSubItemActive = item.subItems?.some(subItem => subItem.key === activeComponent);

  return (
    <>
      {item.subItems ? (
        <div className="mb-1">
          <div
            className={`flex justify-between items-center py-3 px-4 cursor-pointer rounded-md transition-colors ${
              isSubItemActive ? "bg-indigo-100 text-indigo-700" : "hover:bg-gray-100"
            }`}
            onClick={() => toggleExpand(item.key)}
          >
            <div className="flex items-center gap-3">
              <span className={`text-lg ${isSubItemActive ? "text-indigo-600" : "text-gray-500"}`}>
                {item.icon}
              </span>
              <span className={`text-sm font-medium ${isSubItemActive ? "text-indigo-700" : "text-gray-700"}`}>
                {item.title}
              </span>
            </div>
            <span className="text-gray-500">
              {isExpanded ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
            </span>
          </div>
          {isExpanded && (
            <div className="ml-10 mt-1 space-y-1">
              {item.subItems.map((subItem) => (
                <div
                  key={subItem.key}
                  className={`flex items-center gap-2 py-2 px-3 text-sm font-medium cursor-pointer rounded-md transition-colors ${
                    activeComponent === subItem.key
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                  onClick={() => { onSelect(subItem.key); }}
                >
                  {subItem.title}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div
          className={`flex items-center gap-3 py-3 px-4 cursor-pointer rounded-md transition-colors mb-1 ${
            isActive
              ? "bg-indigo-100 text-indigo-700"
              : "hover:bg-gray-100"
          }`}
          onClick={() => { onSelect(item.key); }}
        >
          <span className={`text-lg ${isActive ? "text-indigo-600" : "text-gray-500"}`}>
            {item.icon}
          </span>
          <span className={`text-sm font-medium ${isActive ? "text-indigo-700" : "text-gray-700"}`}>
            {item.title}
          </span>
        </div>
      )}
    </>
  );
};

const Sidebar = ({ onSelect, isOpen, toggleSidebar, activeComponent }) => {
  const [expandedItems, setExpandedItems] = useState({});

  // Auto-expand the section containing the active component
  useEffect(() => {
    menuItems.forEach(item => {
      if (item.subItems && item.subItems.some(subItem => subItem.key === activeComponent)) {
        setExpandedItems(prev => ({
          ...prev,
          [item.key]: true
        }));
      }
    });
  }, [activeComponent]);

  const toggleExpand = (key) => {
    setExpandedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <div
        className={`fixed top-0 left-0 h-screen bg-white border-r border-gray-200 z-50 transition-all duration-300 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 ${
          isOpen ? "w-64 translate-x-0" : "w-0 -translate-x-full"
        } md:translate-x-0 md:w-72`}
      >
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <FaHotel className="text-indigo-600 text-2xl" />
            <h2 className="text-lg font-bold text-gray-800">HMS Pro</h2>
          </div>
          <button className="md:hidden text-gray-500 hover:text-gray-700" onClick={toggleSidebar}>
            <FaTimes size={20} />
          </button>
        </div>

        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
              <FaUserCircle className="text-indigo-600 text-xl" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">Admin User</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
          </div>
        </div>

        <div className="py-4">
          {menuItems.map((item) => (
            <MenuItem
              key={item.key}
              item={item}
              onSelect={onSelect}
              toggleSidebar={toggleSidebar}
              isExpanded={expandedItems[item.key]}
              toggleExpand={toggleExpand}
              activeComponent={activeComponent}
            />
          ))}
        </div>
      </div>
    </>
  );
};

const Header = ({ toggleSidebar, title }) => {
  return (
    <header className="bg-white border-b border-gray-200 py-3 px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          className="p-2 rounded-md text-gray-500 hover:bg-gray-100 md:hidden focus:outline-none"
          onClick={toggleSidebar}
        >
          <FaBars size={18} />
        </button>
        <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <input
            type="text"
            placeholder="Search..."
            className="py-2 pl-10 pr-4 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-64 text-sm"
          />
          <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
        </div>
        
        <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full">
          <FaBell size={18} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center md:hidden">
          <FaUserCircle className="text-indigo-600" />
        </div>
      </div>
    </header>
  );
};

const HotelManagementSystem = () => {
  const [selectedComponent, setSelectedComponent] = useState("homepage");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Get component display name
  const getComponentTitle = () => {
    for (const item of menuItems) {
      if (item.key === selectedComponent) return item.title;
      
      const subItem = item.subItems?.find(sub => sub.key === selectedComponent);
      if (subItem) return subItem.title;
    }
    return "homepage";
  };

  // Check if viewport is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleComponentSelect = (component) => {
    setSelectedComponent(component);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  // Map keys to components
  const componentMap = {
    dashboard: <Dashboard />,
    hotels: <HotelForm />,
    rooms: <RoomManagement />,
    guests: <GuestManagement />,
    bookings: <BookingManagement />,
    menuitem: <MenuItemManagement />,
    resturant: <RestaurantManagement />,
    orderdetails: <OrderDetailsManagement />,
    orders: <OrderManagement1 />,
    staff: <StaffManagement />,
    reception: <ReceptionManagement />,
    employee: <EmployeeShiftManagement />,
    cleaning: <CleaningScheduleManagement />,
    events: <EventManagement />,
    inventory: <InventoryManagement />,
    suppliers: <SupplierManagement />,
    service: <ServiceManagement />,
    feedback: <FeedbackManagement />,
    guestservice: <GuestServiceManagement />,
    payment: <PaymentManagement />,
    bookingsdetails: <BookingDetails />,
    homepage: <HomePage/>,
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        onSelect={handleComponentSelect}
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        activeComponent={selectedComponent}
      />

      {/* Main Content */}
      <div className="flex-1 transition-all duration-300 md:ml-72">
        <Header toggleSidebar={toggleSidebar} title={getComponentTitle()} />
        
        <main className="p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="transition-opacity duration-300">
              {componentMap[selectedComponent] || (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <FaHotel size={48} className="mb-4 text-gray-300" />
                  <p>Select a module from the sidebar to begin</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default HotelManagementSystem;