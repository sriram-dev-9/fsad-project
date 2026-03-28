package com.stagescript.controller;

import com.stagescript.model.Script;
import com.stagescript.service.ScriptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scripts")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class ScriptController {

    private final ScriptService scriptService;

    // GET /api/scripts
    @GetMapping
    public ResponseEntity<List<Script>> getAll() {
        return ResponseEntity.ok(scriptService.getAllScripts());
    }

    // GET /api/scripts/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Script> getById(@PathVariable Long id) {
        return ResponseEntity.ok(scriptService.getScriptById(id));
    }

    // GET /api/scripts/search?title=hamlet
    @GetMapping("/search")
    public ResponseEntity<List<Script>> search(@RequestParam String title) {
        return ResponseEntity.ok(scriptService.searchScripts(title));
    }

    // POST /api/scripts
    @PostMapping
    public ResponseEntity<Script> create(@Valid @RequestBody Script script) {
        return ResponseEntity.status(HttpStatus.CREATED).body(scriptService.createScript(script));
    }

    // PUT /api/scripts/{id}
    @PutMapping("/{id}")
    public ResponseEntity<Script> update(
            @PathVariable Long id,
            @Valid @RequestBody Script script) {
        return ResponseEntity.ok(scriptService.updateScript(id, script));
    }

    // DELETE /api/scripts/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        scriptService.deleteScript(id);
        return ResponseEntity.noContent().build();
    }
}
