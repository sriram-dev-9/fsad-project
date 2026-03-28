package com.stagescript.controller;

import com.stagescript.model.RoleAssignment;
import com.stagescript.service.RoleAssignmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class RoleAssignmentController {

    private final RoleAssignmentService roleService;

    // GET /api/roles
    @GetMapping
    public ResponseEntity<List<RoleAssignment>> getAll() {
        return ResponseEntity.ok(roleService.getAllRoles());
    }

    // GET /api/roles/script/{scriptId}
    @GetMapping("/script/{scriptId}")
    public ResponseEntity<List<RoleAssignment>> getByScript(@PathVariable Long scriptId) {
        return ResponseEntity.ok(roleService.getRolesByScript(scriptId));
    }

    // GET /api/roles/{id}
    @GetMapping("/{id}")
    public ResponseEntity<RoleAssignment> getById(@PathVariable Long id) {
        return ResponseEntity.ok(roleService.getRoleById(id));
    }

    // POST /api/roles?characterId=1&scriptId=1
    @PostMapping
    public ResponseEntity<RoleAssignment> create(
            @Valid @RequestBody RoleAssignment role,
            @RequestParam Long characterId,
            @RequestParam Long scriptId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(roleService.createRole(role, characterId, scriptId));
    }

    // PUT /api/roles/{id}
    @PutMapping("/{id}")
    public ResponseEntity<RoleAssignment> update(
            @PathVariable Long id,
            @Valid @RequestBody RoleAssignment role) {
        return ResponseEntity.ok(roleService.updateRole(id, role));
    }

    // DELETE /api/roles/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        roleService.deleteRole(id);
        return ResponseEntity.noContent().build();
    }
}
