import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
// import HotelForm from './components/Hotel'
// import GuestManagement from './components/Guest'
// import BookingManagement from './components/Booking'
// import RoomManagement from './components/Room'
import HotelManagementSystem from './components/NavBar'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      {/* <HotelForm/> */}
      {/* <GuestManagement/> */}
      {/* <BookingManagement/> */}
      {/* <RoomManagement/> */}
      <HotelManagementSystem/>
    </>
  )
}

export default App
