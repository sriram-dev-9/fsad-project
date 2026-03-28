package com.stagescript.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "role_assignments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoleAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "character_id", nullable = false)
    private Character character;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "script_id", nullable = false)
    private Script script;

    @NotBlank(message = "Actor name is required")
    private String actor;

    private String scene;

    @Enumerated(EnumType.STRING)
    private RoleType roleType;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public enum RoleType {
        LEAD, SUPPORTING, UNDERSTUDY, WALK_ON
    }
}
