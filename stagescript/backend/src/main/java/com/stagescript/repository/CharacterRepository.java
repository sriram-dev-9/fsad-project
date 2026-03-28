package com.stagescript.repository;

import com.stagescript.model.Character;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CharacterRepository extends JpaRepository<Character, Long> {
    List<Character> findByScriptId(Long scriptId);
    List<Character> findByType(Character.CharacterType type);
    boolean existsByNameAndScriptId(String name, Long scriptId);
}
