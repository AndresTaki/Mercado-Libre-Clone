package com.inventory.domain.model.order;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    private UUID id;
    private UUID userId;
    private String orderNumber;
    private OrderStatus status;
    private BigDecimal totalAmount;
    private String shippingAddress;
    
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public void calculateTotal() {
        if (items != null) {
            this.totalAmount = items.stream()
                    .filter(item -> item != null && item.getSubtotal() != null)
                    .map(item -> item.getSubtotal())
                    .reduce(BigDecimal.ZERO, (a, b) -> a.add(b));
        } else {
            this.totalAmount = BigDecimal.ZERO;
        }
    }
}
