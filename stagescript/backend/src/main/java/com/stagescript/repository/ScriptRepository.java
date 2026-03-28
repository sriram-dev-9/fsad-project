package com.stagescript.repository;

import com.stagescript.model.Script;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScriptRepository extends JpaRepository<Script, Long> {
    List<Script> findByTitleContainingIgnoreCase(String title);
    List<Script> findByGenre(String genre);
}
