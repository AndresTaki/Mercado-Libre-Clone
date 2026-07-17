package com.inventory.infrastructure.input.rest;

import com.inventory.domain.model.inventory.InventoryTransaction;
import com.inventory.domain.port.input.InventoryUseCase;
import com.inventory.infrastructure.input.rest.dto.InventoryTransactionRequest;
import com.inventory.infrastructure.input.rest.dto.InventoryTransactionResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryUseCase inventoryUseCase;

    @PostMapping("/transactions")
    public ResponseEntity<InventoryTransactionResponse> processTransaction(@RequestBody InventoryTransactionRequest request) {
        InventoryTransaction transaction = InventoryTransaction.builder()
                .productId(request.getProductId())
                .type(request.getType())
                .quantity(request.getQuantity())
                .reference(request.getReference())
                .notes(request.getNotes())
                .build();

        InventoryTransaction processedTransaction = inventoryUseCase.processTransaction(transaction);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(processedTransaction));
    }

    @GetMapping("/products/{productId}/transactions")
    public ResponseEntity<List<InventoryTransactionResponse>> getProductTransactions(@PathVariable UUID productId) {
        List<InventoryTransactionResponse> responses = inventoryUseCase.getTransactionsByProduct(productId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    private InventoryTransactionResponse toResponse(InventoryTransaction transaction) {
        InventoryTransactionResponse response = new InventoryTransactionResponse();
        response.setId(transaction.getId());
        response.setProductId(transaction.getProductId());
        response.setType(transaction.getType());
        response.setQuantity(transaction.getQuantity());
        response.setReference(transaction.getReference());
        response.setNotes(transaction.getNotes());
        response.setTransactionDate(transaction.getTransactionDate());
        return response;
    }
}
