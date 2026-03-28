package com.stagescript.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "characters")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Character {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Character name is required")
    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CharacterType type;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String actor;

    private String firstAppearance;

    private String color;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "script_id")
    private Script script;

    public enum CharacterType {
        PROTAGONIST, ANTAGONIST, SUPPORTING,
        COMIC_RELIEF, NARRATOR, MINOR
    }
}
