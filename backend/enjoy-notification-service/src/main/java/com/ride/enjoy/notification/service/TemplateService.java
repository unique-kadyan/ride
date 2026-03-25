package com.ride.enjoy.notification.service;

import com.ride.enjoy.notification.entity.NotificationTemplate;
import com.ride.enjoy.notification.enums.NotificationType;
import com.ride.enjoy.notification.repository.NotificationTemplateRepository;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class TemplateService {

    private static final Pattern PLACEHOLDER_PATTERN = Pattern.compile("\\{(\\w+)\\}");

    private final NotificationTemplateRepository templateRepository;

    public TemplateService(NotificationTemplateRepository templateRepository) {
        this.templateRepository = templateRepository;
    }

    public String renderTitle(NotificationType type, Map<String, String> placeholders) {
        String template = getTemplate(type).getTitleTemplate();
        return replacePlaceholders(template, placeholders);
    }

    public String renderBody(NotificationType type, Map<String, String> placeholders) {
        String template = getTemplate(type).getBodyTemplate();
        return replacePlaceholders(template, placeholders);
    }

    public NotificationTemplate getTemplate(NotificationType type) {
        return templateRepository.findByType(type)
            .orElseGet(() -> {
                // Return default template from enum
                NotificationTemplate defaultTemplate = new NotificationTemplate();
                defaultTemplate.setType(type);
                defaultTemplate.setTitleTemplate(type.getDefaultTitle());
                defaultTemplate.setBodyTemplate(type.getDefaultBody());
                return defaultTemplate;
            });
    }

    public NotificationTemplate saveTemplate(NotificationTemplate template) {
        return templateRepository.save(template);
    }

    public NotificationTemplate createOrUpdateTemplate(NotificationType type, String title, String body,
                                                       boolean pushEnabled, boolean smsEnabled, boolean emailEnabled) {
        NotificationTemplate template = templateRepository.findByType(type)
            .orElseGet(() -> {
                NotificationTemplate newTemplate = new NotificationTemplate();
                newTemplate.setType(type);
                return newTemplate;
            });

        template.setTitleTemplate(title);
        template.setBodyTemplate(body);
        template.setPushEnabled(pushEnabled);
        template.setSmsEnabled(smsEnabled);
        template.setEmailEnabled(emailEnabled);

        return templateRepository.save(template);
    }

    private String replacePlaceholders(String template, Map<String, String> placeholders) {
        if (placeholders == null || placeholders.isEmpty()) {
            return template;
        }

        StringBuffer result = new StringBuffer();
        Matcher matcher = PLACEHOLDER_PATTERN.matcher(template);

        while (matcher.find()) {
            String key = matcher.group(1);
            String replacement = placeholders.getOrDefault(key, matcher.group(0));
            matcher.appendReplacement(result, Matcher.quoteReplacement(replacement));
        }
        matcher.appendTail(result);

        return result.toString();
    }
}
