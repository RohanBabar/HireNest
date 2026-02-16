import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const ProtectedRoute = ({children, adminOnly = false, allowAdmin = false}) => {
    const {user} = useSelector(store=>store.auth);
    const {admin} = useSelector(store=>store.adminAuth);

    const navigate = useNavigate();

    useEffect(()=>{
        if (adminOnly) {
            if (!admin || admin.role !== 'admin') {
                navigate("/admin/login");
            }
            return;
        }

        if (!user) {
            if (allowAdmin && admin && admin.role === 'admin') {
                return;
            }
            navigate("/login");
            return;
        }

        if (!allowAdmin && user.role !== 'recruiter' && user.role !== 'admin') {
            navigate("/");
            return;
        }

        if (allowAdmin) {
            const activeRole = user?.role || admin?.role;
            if (activeRole !== 'recruiter' && activeRole !== 'admin') {
                navigate("/");
                return;
            }
        }
    },[user, admin, adminOnly, allowAdmin, navigate]);

    return (
        <>
        {children}
        </>
    )
};
export default ProtectedRoute;