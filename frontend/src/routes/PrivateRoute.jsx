import React from "react"
import { Outlet } from "react-router-dom"

const PrivateRoute = ({ allowedRoles }) => {
  return <Outlet />
  // console.log("Privated Route : ",Outlet);
}

export default PrivateRoute
