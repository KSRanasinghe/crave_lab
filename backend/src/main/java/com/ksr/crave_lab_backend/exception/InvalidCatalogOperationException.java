package com.ksr.crave_lab_backend.exception;

// Generic "that doesn't make sense for the menu/combo offers" exception -
// e.g. a price missing where one is required, or a combo offer built from
// an inactive item. Reusable across menu item + combo offer management
// instead of one exception class per specific rule.
public class InvalidCatalogOperationException extends RuntimeException {

    public InvalidCatalogOperationException(String message) {
        super(message);
    }
}
