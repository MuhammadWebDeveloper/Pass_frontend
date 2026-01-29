// Can be anywhere in your app
import { useContext } from "react";
import { AuthContext } from "./AuthContext";

const LogoutButton = () => {
    const { logoutUser } = useContext(AuthContext);

    return <button onClick={logoutUser}>Logout</button>;
};

export default LogoutButton;
