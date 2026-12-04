package com.skillconnect.auth.config;

import com.skillconnect.auth.entity.Role;
import com.skillconnect.auth.entity.User;
import com.skillconnect.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDefaultUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (!userRepository.existsByEmailIgnoreCase("admin@skillconnect.in")) {
                userRepository.save(new User(
                        "Admin Coordinator",
                        "admin@skillconnect.in",
                        passwordEncoder.encode("Admin@123"),
                        Role.ADMIN
                ));
            }
            if (!userRepository.existsByEmailIgnoreCase("student@skillconnect.in")) {
                userRepository.save(new User(
                        "Aarav Sharma",
                        "student@skillconnect.in",
                        passwordEncoder.encode("Student@123"),
                        Role.STUDENT
                ));
            }
        };
    }
}
