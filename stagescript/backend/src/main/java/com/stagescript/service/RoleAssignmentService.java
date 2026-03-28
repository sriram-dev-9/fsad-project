package com.stagescript.service;

import com.stagescript.model.RoleAssignment;
import com.stagescript.repository.CharacterRepository;
import com.stagescript.repository.RoleAssignmentRepository;
import com.stagescript.repository.ScriptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class RoleAssignmentService {

    private final RoleAssignmentRepository roleRepository;
    private final CharacterRepository characterRepository;
    private final ScriptRepository scriptRepository;

    public List<RoleAssignment> getAllRoles() {
        return roleRepository.findAll();
    }

    public List<RoleAssignment> getRolesByScript(Long scriptId) {
        return roleRepository.findByScriptId(scriptId);
    }

    public RoleAssignment getRoleById(Long id) {
        return roleRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Role not found with id: " + id));
    }

    public RoleAssignment createRole(RoleAssignment role, Long characterId, Long scriptId) {
        var character = characterRepository.findById(characterId)
                .orElseThrow(() -> new NoSuchElementException("Character not found: " + characterId));
        var script = scriptRepository.findById(scriptId)
                .orElseThrow(() -> new NoSuchElementException("Script not found: " + scriptId));
        role.setCharacter(character);
        role.setScript(script);
        return roleRepository.save(role);
    }

    public RoleAssignment updateRole(Long id, RoleAssignment updated) {
        var existing = getRoleById(id);
        existing.setActor(updated.getActor());
        existing.setScene(updated.getScene());
        existing.setRoleType(updated.getRoleType());
        existing.setNotes(updated.getNotes());
        return roleRepository.save(existing);
    }

    public void deleteRole(Long id) {
        if (!roleRepository.existsById(id)) {
            throw new NoSuchElementException("Role not found with id: " + id);
        }
        roleRepository.deleteById(id);
    }
}
