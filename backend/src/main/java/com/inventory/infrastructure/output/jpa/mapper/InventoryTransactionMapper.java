package com.inventory.infrastructure.output.jpa.mapper;

import com.inventory.domain.model.inventory.InventoryTransaction;
import com.inventory.infrastructure.output.jpa.entity.InventoryTransactionEntity;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface InventoryTransactionMapper {
    InventoryTransaction toDomain(InventoryTransactionEntity entity);
    InventoryTransactionEntity toEntity(InventoryTransaction domain);
}
