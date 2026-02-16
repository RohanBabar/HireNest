import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const AdminPrivateRoute = ({ children }) => {
    const { admin } = useSelector(store => store.adminAuth);
    const navigate = useNavigate();

    useEffect(() => {
        if (!admin || admin.role !== 'admin') {
            navigate('/admin/login');
        }
    }, [admin, navigate]);

    if (!admin || admin.role !== 'admin') {
        return null;
    }

    return children;
};

export default AdminPrivateRoute;


