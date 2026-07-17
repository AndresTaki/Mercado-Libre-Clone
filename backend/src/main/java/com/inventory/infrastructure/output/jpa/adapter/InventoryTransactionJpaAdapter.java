package com.inventory.infrastructure.output.jpa.adapter;

import com.inventory.domain.model.inventory.InventoryTransaction;
import com.inventory.domain.port.output.InventoryTransactionOutputPort;
import com.inventory.infrastructure.output.jpa.entity.InventoryTransactionEntity;
import com.inventory.infrastructure.output.jpa.mapper.InventoryTransactionMapper;
import com.inventory.infrastructure.output.jpa.repository.InventoryTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@SuppressWarnings("null")
public class InventoryTransactionJpaAdapter implements InventoryTransactionOutputPort {

    private final InventoryTransactionRepository repository;
    private final InventoryTransactionMapper mapper;

    @Override
    public InventoryTransaction save(InventoryTransaction transaction) {
        InventoryTransactionEntity entity = mapper.toEntity(transaction);
        InventoryTransactionEntity savedEntity = repository.save(entity);
        return mapper.toDomain(savedEntity);
    }

    @Override
    public List<InventoryTransaction> findByProductId(UUID productId) {
        return repository.findByProductId(productId).stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }
}
