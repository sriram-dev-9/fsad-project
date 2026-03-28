package com.stagescript.repository;

import com.stagescript.model.RoleAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoleAssignmentRepository extends JpaRepository<RoleAssignment, Long> {
    List<RoleAssignment> findByScriptId(Long scriptId);
    List<RoleAssignment> findByCharacterId(Long characterId);
    List<RoleAssignment> findByActorContainingIgnoreCase(String actor);
}
