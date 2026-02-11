package com.testdb.resource;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ResourceRepository extends MongoRepository<Resource, String> {

    List<Resource> findByNameIgnoreCaseContaining(String name);
}
