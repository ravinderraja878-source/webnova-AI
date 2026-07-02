package com.webnova.api.repository;

import com.webnova.api.model.CreditTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CreditTransactionRepository extends JpaRepository<CreditTransaction, String> {
    List<CreditTransaction> findByOrganizationIdOrderByCreatedAtDesc(String organizationId);
}
