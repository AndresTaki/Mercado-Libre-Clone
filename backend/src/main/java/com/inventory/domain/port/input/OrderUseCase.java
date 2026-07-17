package com.inventory.domain.port.input;

import com.inventory.domain.model.order.Order;
import com.inventory.domain.model.order.OrderStatus;

import java.util.List;
import java.util.UUID;

public interface OrderUseCase {
    Order createOrder(Order order);
    Order getOrderById(UUID id);
    List<Order> getOrdersByUserId(UUID userId);
    List<Order> getAllOrders();
    Order updateOrderStatus(UUID id, OrderStatus newStatus);
}
