package com.webnova.api.repository;

import com.webnova.api.model.OrganizationMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationMemberRepository extends JpaRepository<OrganizationMember, String> {
    List<OrganizationMember> findByUserId(String userId);
    List<OrganizationMember> findByOrganizationId(String organizationId);
    Optional<OrganizationMember> findByOrganizationIdAndUserId(String organizationId, String userId);
}
