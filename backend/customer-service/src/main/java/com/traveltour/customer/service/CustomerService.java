package com.traveltour.customer.service;

import com.traveltour.customer.dto.CustomerAddressRequest;
import com.traveltour.customer.dto.CustomerAddressResponse;
import com.traveltour.customer.dto.CustomerRequest;
import com.traveltour.customer.dto.CustomerResponse;
import com.traveltour.customer.entity.Customer;
import com.traveltour.customer.entity.CustomerAddress;
import com.traveltour.customer.exception.CustomerConflictException;
import com.traveltour.customer.exception.CustomerValidationException;
import com.traveltour.customer.exception.ResourceNotFoundException;
import com.traveltour.customer.repository.CustomerAddressRepository;
import com.traveltour.customer.repository.CustomerRepository;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CustomerService {
    private final CustomerRepository customerRepository;
    private final CustomerAddressRepository addressRepository;

    public CustomerService(CustomerRepository customerRepository, CustomerAddressRepository addressRepository) {
        this.customerRepository = customerRepository;
        this.addressRepository = addressRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> getAll() {
        return customerRepository.findAll().stream().map(CustomerResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse getById(Long id) {
        return CustomerResponse.from(findCustomer(id));
    }

    @Transactional(readOnly = true)
    public CustomerResponse getByEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new CustomerValidationException("Customer email is required");
        }
        Customer customer = customerRepository.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found for the supplied email"));
        return CustomerResponse.from(customer);
    }

    public CustomerResponse create(CustomerRequest request) {
        if (customerRepository.existsByEmail(request.email())) {
            throw new CustomerConflictException("A customer with this email already exists");
        }
        Customer customer = new Customer();
        apply(request, customer);
        return CustomerResponse.from(customerRepository.save(customer));
    }

    public CustomerResponse upsert(CustomerRequest request) {
        String email = request.email().trim();
        Customer customer = customerRepository.findByEmailIgnoreCase(email)
                .orElseGet(Customer::new);
        customer.setFullName(request.fullName().trim());
        customer.setEmail(email);
        customer.setPhone(request.phone().trim());
        return CustomerResponse.from(customerRepository.save(customer));
    }

    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer customer = findCustomer(id);
        if (customerRepository.existsByEmailAndIdNot(request.email(), id)) {
            throw new CustomerConflictException("A customer with this email already exists");
        }
        apply(request, customer);
        return CustomerResponse.from(customerRepository.save(customer));
    }

    public void delete(Long id) {
        customerRepository.delete(findCustomer(id));
    }

    @Transactional(readOnly = true)
    public List<CustomerAddressResponse> getAddresses(Long customerId) {
        findCustomer(customerId);
        return addressRepository.findAllByCustomerIdOrderById(customerId).stream()
                .map(CustomerAddressResponse::from)
                .toList();
    }

    public CustomerAddressResponse addAddress(Long customerId, CustomerAddressRequest request) {
        Customer customer = findCustomer(customerId);
        CustomerAddress address = new CustomerAddress();
        address.setCustomer(customer);
        clearOtherDefaultAddresses(customerId, null, request.defaultAddress());
        apply(request, address);
        return CustomerAddressResponse.from(addressRepository.save(address));
    }

    public CustomerAddressResponse updateAddress(
            Long customerId, Long addressId, CustomerAddressRequest request) {
        findCustomer(customerId);
        CustomerAddress address = findAddress(customerId, addressId);
        clearOtherDefaultAddresses(customerId, addressId, request.defaultAddress());
        apply(request, address);
        return CustomerAddressResponse.from(addressRepository.save(address));
    }

    public void deleteAddress(Long customerId, Long addressId) {
        findCustomer(customerId);
        addressRepository.delete(findAddress(customerId, addressId));
    }

    private Customer findCustomer(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
    }

    private CustomerAddress findAddress(Long customerId, Long addressId) {
        return addressRepository.findByIdAndCustomerId(addressId, customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found: " + addressId));
    }

    private void clearOtherDefaultAddresses(Long customerId, Long selectedAddressId, boolean selectingDefault) {
        if (!selectingDefault) {
            return;
        }
        addressRepository.findAllByCustomerIdOrderById(customerId).stream()
                .filter(CustomerAddress::isDefaultAddress)
                .filter(address -> !Objects.equals(address.getId(), selectedAddressId))
                .forEach(address -> address.setDefaultAddress(false));
    }

    private void apply(CustomerRequest request, Customer customer) {
        customer.setFullName(request.fullName());
        customer.setEmail(request.email());
        customer.setPhone(request.phone());
    }

    private void apply(CustomerAddressRequest request, CustomerAddress address) {
        address.setAddressLine(request.addressLine());
        address.setCity(request.city());
        address.setStateProvince(request.stateProvince());
        address.setCountry(request.country());
        address.setPostalCode(request.postalCode());
        address.setDefaultAddress(request.defaultAddress());
    }
}
