import { ClockIcon, LogOutIcon, User } from 'lucide-react'
import React from 'react'

const Header = ({user,dropdownOpen,setDropdownOpen,navigate,handleLogout}) => {
  return (
   <header className="flex justify-between items-center mb-6 sticky top-0 bg-base z-50 shadow-md px-4 py-2">
  <div className="flex items-center gap-3">
    <h1 className="text-3xl font-bold text-primary">Welcome, {user.username}</h1>
  </div>

  <div className="flex items-center gap-2 relative">
    <button
      className="w-10 h-10 cursor-pointer rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg"
      onClick={() => setDropdownOpen(!dropdownOpen)}
    >
      {user.username.charAt(0).toUpperCase()}
    </button>

    {dropdownOpen && (
      <div className="absolute right-0 mt-41 w-40 bg-white border border-gray-200 rounded-lg shadow-lg">
        <button
          onClick={() => navigate("/userprofile")}
          className="flex items-center gap-2 px-4 py-2 w-full text-left text-red-600 hover:bg-gray-100 rounded-lg"
        >
          <User className="w-4 h-4" />
          User Profile
        </button>
        <button
          onClick={() => navigate("/marks-history")}
          className="flex items-center gap-2 px-4 py-2 w-full text-left text-red-600 hover:bg-gray-100 rounded-lg"
        >
          <ClockIcon className="w-4 h-4" />
          History
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 w-full text-left text-red-600 hover:bg-gray-100 rounded-lg"
        >
          <LogOutIcon className="w-4 h-4" />
          Logout
        </button>
      </div>
    )}
  </div>
</header>
  )
}

export default Header