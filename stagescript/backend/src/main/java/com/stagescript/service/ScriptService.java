package com.stagescript.service;

import com.stagescript.model.Script;
import com.stagescript.repository.ScriptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class ScriptService {

    private final ScriptRepository scriptRepository;

    public List<Script> getAllScripts() {
        return scriptRepository.findAll();
    }

    public Script getScriptById(Long id) {
        return scriptRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Script not found with id: " + id));
    }

    public Script createScript(Script script) {
        return scriptRepository.save(script);
    }

    public Script updateScript(Long id, Script updated) {
        var existing = getScriptById(id);
        existing.setTitle(updated.getTitle());
        existing.setGenre(updated.getGenre());
        existing.setNumActs(updated.getNumActs());
        existing.setContent(updated.getContent());
        return scriptRepository.save(existing);
    }

    public void deleteScript(Long id) {
        if (!scriptRepository.existsById(id)) {
            throw new NoSuchElementException("Script not found with id: " + id);
        }
        scriptRepository.deleteById(id);
    }

    public List<Script> searchScripts(String title) {
        return scriptRepository.findByTitleContainingIgnoreCase(title);
    }
}
