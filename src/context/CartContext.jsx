import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const CartContext = createContext();

const ORDER_REQUEST_STORAGE_KEY = 'muxx_order_request';
const LEGACY_CART_STORAGE_KEY = 'muxx_cart_items';

export function CartProvider({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ORDER_REQUEST_STORAGE_KEY) || 'null');
      return saved ? [{ ...saved, quantity: 1 }] : [];
    } catch (e) {
      console.warn('Order request storage read error:', e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
      if (items[0]) localStorage.setItem(ORDER_REQUEST_STORAGE_KEY, JSON.stringify(items[0]));
      else localStorage.removeItem(ORDER_REQUEST_STORAGE_KEY);
    } catch (e) {
      console.warn('Order request storage save error:', e);
    }
  }, [items]);

  const startOrder = (product) => {
    const selectedService = {
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      currency: product.currency || 'LKR',
      category: product.category || 'Service',
      type: product.period ? 'package' : 'service',
      planId: product.planId || null,
      period: product.period || null,
      deliveryTime: product.deliveryTime || null,
      quantity: 1,
    };

    setItems([selectedService]);
    if (loading || !isAuthenticated) {
      navigate('/account?mode=register&next=%2Fcheckout');
      return;
    }

    navigate('/checkout');
  };

  const clearOrderRequest = () => {
    setItems([]);
  };

  const totalAmount = items[0]
    ? (Number(items[0].price) || 0)
    : 0;

  return (
    <CartContext.Provider
      value={{
        items,
        startOrder,
        clearOrderRequest,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
