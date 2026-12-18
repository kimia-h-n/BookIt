import { NavLink } from "react-router-dom";
import "./NavBar.css";
import { useAuth } from "../../context/AuthContext"


export default function NavBar() {
    const { user, status, logout } = useAuth();

    return (
        <nav className="navbar">

            <NavLink to="/" className="logo">
                📅 BookIt
            </NavLink>

            <div className="navLinks">
                <NavLink to="/">Home</NavLink>
                <NavLink to="/companies">Companies</NavLink>
                <NavLink to="my-bookings">My Bookings</NavLink>
                {status === 'loading' ? null : user ? (
                    <div className="userSection">
                        <span>👤 {user.name}</span>
                        <button onClick={logout}>Logout</button>
                    </div>
                ) : (
                    <NavLink to="/login">Login</NavLink>
                )}
            </div>

        </nav>
    );
}