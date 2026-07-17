package com.inventory.domain.port.output;

import com.inventory.domain.model.order.Order;
import com.inventory.domain.model.order.OrderStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepositoryPort {
    Order save(Order order);
    Optional<Order> findById(UUID id);
    List<Order> findByUserId(UUID userId);
    List<Order> findAll();
    Order updateStatus(UUID id, OrderStatus newStatus);
}
