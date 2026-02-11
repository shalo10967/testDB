package com.testdb.config;

import com.testdb.resource.Resource;
import com.testdb.resource.ResourceRepository;
import com.testdb.resource.ResourceType;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final ResourceRepository resourceRepository;

    public DataInitializer(ResourceRepository resourceRepository) {
        this.resourceRepository = resourceRepository;
    }

    @Override
    public void run(String... args) {
        if (resourceRepository.count() > 0) {
            return;
        }
        List<Resource> defaults = List.of(
                resource("Sala A", ResourceType.SALA),
                resource("Sala B", ResourceType.SALA),
                resource("PC-01", ResourceType.COMPUTADOR),
                resource("PC-02", ResourceType.COMPUTADOR),
                resource("Vehículo 1", ResourceType.VEHICULO),
                resource("Vehículo 2", ResourceType.VEHICULO)
        );
        resourceRepository.saveAll(defaults);
    }

    private static Resource resource(String name, ResourceType type) {
        Resource r = new Resource();
        r.setName(name);
        r.setType(type);
        r.setEnabled(true);
        return r;
    }
}
