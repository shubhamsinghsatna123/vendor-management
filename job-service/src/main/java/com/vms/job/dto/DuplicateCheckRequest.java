package com.vms.job.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DuplicateCheckRequest {
    private String name;
    private String email;
    private String phone;
    private List<String> skills;
    private String experience;
    private String vendorName;
}
