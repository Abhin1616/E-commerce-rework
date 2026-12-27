import { useEffect } from "react"
import { Navigate, Route, Routes, useLocation } from "react-router-dom"
import CustomerRegister from "./pages/Customer/CustomerRegister"
import CustomerLogin from "./pages/Customer/CustomerLogin"
import CustomerHome from "./pages/Customer/CustomerHome"
import SellerRegister from "./pages/Seller/SellerRegister"
import SellerLogin from "./pages/Seller/SellerLogin"
import SellerHome from "./pages/Seller/SellerHome"
import SellerAddProduct from "./pages/Seller/SellerAddProduct"
import CustomerViewProduct from "./pages/Customer/CustomerViewProduct"
import SellerIsAuthenticated from "./pages/Seller/SellerIsAuthenticated"
import SellerEditProduct from "./pages/Seller/SellerEditProduct"
import SellerViewAddedProducts from "./pages/Seller/SellerViewAddedProducts"
import SellerViewProduct from "./pages/Seller/SellerViewProduct"
import Navbar from "./pages/Navbar"
import CustomerCart from "./pages/Customer/CustomerCart"
import CustomerProfile from "./pages/Customer/CustomerProfile"
import CustomerCheckout from "./pages/Customer/CustomerCheckout"
import CustomerAddAddress from "./pages/Customer/CustomerAddAddress"
import SellerProfile from "./pages/Seller/SellerProfile"
import CustomerEditAddress from "./pages/Customer/CustomerEditAddress"
import CustomerOrders from "./pages/Customer/CustomerOrders"
import SellerOrders from "./pages/Seller/SellerOrders"
import SellerViewSingleOrder from "./pages/Seller/SellerViewSingleOrder"
import NotFoundTemplate from "./components/NotFoundTemplate"
import CustomerShop from "./pages/Customer/CustomerShop"
import CartDrawer from "./components/CartDrawer"
import Footer from "./components/Footer"
import { useSmoothScroll } from "./lib/useSmoothScroll"
function App() {
  useSmoothScroll();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main key={pathname} className="page-in flex-1">
      <Routes>
        <Route path="/shoppingApp/register" element={<CustomerRegister />}></Route>
        <Route path="/shoppingApp/seller/register" element={<SellerRegister />}></Route>
        <Route path="/shoppingApp/login" element={<CustomerLogin />}></Route>
        <Route path="/shoppingApp/seller/login" element={<SellerLogin />}></Route>
        <Route path="/" element={<Navigate to="/shoppingApp/home" replace />}></Route>
        <Route path="/shoppingApp/home" element={<CustomerHome />}></Route>
        <Route path="/shoppingApp/shop" element={<CustomerShop />}></Route>

        <Route path="/shoppingApp/products/:productId" element={<CustomerViewProduct />}></Route>
        <Route path="/shoppingApp/seller/home" element={<SellerIsAuthenticated><SellerHome /></SellerIsAuthenticated>}></Route>
        <Route path="/shoppingApp/seller/view-orders" element={<SellerIsAuthenticated><SellerOrders /></SellerIsAuthenticated>}></Route>
        <Route path="/shoppingApp/seller/view-orders/:orderId" element={<SellerIsAuthenticated><SellerViewSingleOrder /></SellerIsAuthenticated>}></Route>
        <Route path="/shoppingApp/seller/add-product" element={<SellerIsAuthenticated><SellerAddProduct /></SellerIsAuthenticated>}></Route>
        <Route path="/shoppingApp/seller/edit-product/:productId" element={<SellerIsAuthenticated><SellerEditProduct /></SellerIsAuthenticated>}></Route>
        <Route path="/shoppingApp/seller/products" element={<SellerIsAuthenticated><SellerViewAddedProducts /></SellerIsAuthenticated>}></Route>
        <Route path="/shoppingApp/seller/profile" element={<SellerIsAuthenticated><SellerProfile /></SellerIsAuthenticated>}></Route>
        <Route path="/shoppingApp/seller/view-product/:productId" element={<SellerIsAuthenticated><SellerViewProduct /></SellerIsAuthenticated>}></Route>
        <Route path="/shoppingApp/cart" element={<CustomerCart />}></Route>
        <Route path="/shoppingApp/profile" element={<CustomerProfile />}></Route>
        <Route path="/shoppingApp/checkout" element={<CustomerCheckout />}></Route>
        <Route path="/shoppingApp/profile/add-address" element={<CustomerAddAddress />}></Route>
        <Route path="/shoppingApp/profile/edit-address/:addressId" element={<CustomerEditAddress />}></Route>
        <Route path="/shoppingApp/view-order-history" element={<CustomerOrders />}></Route>
        <Route path="*" element={<NotFoundTemplate />} />
      </Routes>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}

export default App
