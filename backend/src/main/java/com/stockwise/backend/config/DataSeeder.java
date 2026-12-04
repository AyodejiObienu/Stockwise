package com.stockwise.backend.config;

import com.stockwise.backend.entity.GuideCause;
import com.stockwise.backend.entity.GuideStep;
import com.stockwise.backend.entity.Technician;
import com.stockwise.backend.entity.TroubleshootingGuide;
import com.stockwise.backend.repository.TechnicianRepository;
import com.stockwise.backend.repository.TroubleshootingGuideRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final TroubleshootingGuideRepository guideRepository;
    private final TechnicianRepository technicianRepository;

    public DataSeeder(TroubleshootingGuideRepository guideRepository,
                      TechnicianRepository technicianRepository) {
        this.guideRepository = guideRepository;
        this.technicianRepository = technicianRepository;
    }

    @Override
    public void run(String... args) {
        if (guideRepository.count() == 0) {
            seedGuides();
        }
        if (technicianRepository.count() == 0) {
            seedTechnicians();
        }
    }

    private void seedGuides() {
        addGuide("Phone will not charge",
                "The phone does not charge, or charges only on and off.",
                "Smartphone", "Easy", 15,
                new String[][] {
                        {"Dirty or damaged charging port",
                                "Clean the port gently with a wooden toothpick, then try again."},
                        {"Faulty cable or adapter",
                                "Try a different cable and wall adapter."},
                        {"Software glitch",
                                "Restart the phone and install any pending system update."}
                },
                new String[] {
                        "Plug the phone into a wall socket using a different cable.",
                        "Check the charging port for lint or debris and clean it carefully.",
                        "Restart the phone while it is connected to the charger.",
                        "Leave it for 30 minutes and see whether the charging icon appears.",
                        "If nothing changes, book a technician to inspect the port and battery."
                });

        addGuide("Laptop screen flickering",
                "The laptop display flickers, flashes or shows horizontal lines.",
                "Laptop", "Medium", 25,
                new String[][] {
                        {"Outdated or faulty graphics driver",
                                "Update or reinstall the graphics driver."},
                        {"Wrong refresh rate setting",
                                "Set the refresh rate back to the recommended value in display settings."},
                        {"Loose or damaged display cable",
                                "This needs a technician, as the laptop must be opened."}
                },
                new String[] {
                        "Restart the laptop and check whether the flicker continues.",
                        "Open display settings and choose the recommended refresh rate.",
                        "Update the graphics driver from the manufacturer's website.",
                        "Connect an external monitor. If it looks fine, the laptop screen or cable is faulty.",
                        "Book a technician if the external monitor also flickers or the problem remains."
                });

        addGuide("TV has picture but no sound",
                "The television shows a picture but produces no audio.",
                "Television", "Easy", 10,
                new String[][] {
                        {"Muted or very low volume",
                                "Press the volume button and check that mute is off."},
                        {"Wrong audio output selected",
                                "Choose TV speakers in the sound settings."},
                        {"Faulty HDMI or audio cable",
                                "Try another HDMI port or cable."}
                },
                new String[] {
                        "Press volume up on the remote and confirm mute is off.",
                        "Open sound settings and select TV speakers as the output.",
                        "Unplug external devices and test the built-in apps for sound.",
                        "Try a different HDMI port and cable.",
                        "If there is still no sound, book a technician."
                });
    }

    private void addGuide(String title, String description, String category, String difficulty,
                          int minutes, String[][] causes, String[] steps) {
        TroubleshootingGuide guide = new TroubleshootingGuide();
        guide.setTitle(title);
        guide.setDescription(description);
        guide.setCategory(category);
        guide.setDifficulty(difficulty);
        guide.setEstimatedMinutes(minutes);

        List<GuideCause> causeList = new ArrayList<>();
        for (String[] c : causes) {
            GuideCause cause = new GuideCause();
            cause.setCause(c[0]);
            cause.setSolution(c[1]);
            cause.setGuide(guide);
            causeList.add(cause);
        }
        guide.setCauses(causeList);

        List<GuideStep> stepList = new ArrayList<>();
        for (int i = 0; i < steps.length; i++) {
            GuideStep step = new GuideStep();
            step.setStepNumber(i + 1);
            step.setInstruction(steps[i]);
            step.setGuide(guide);
            stepList.add(step);
        }
        guide.setSteps(stepList);

        guideRepository.save(guide);
    }

    private void seedTechnicians() {
        addTechnician("Tunde Adebayo", "Smartphone", "North District", 4.8, "0800-000-0001");
        addTechnician("Chioma Okafor", "Laptop", "City Centre", 4.6, "0800-000-0002");
        addTechnician("Musa Ibrahim", "Television", "West Side", 4.4, "0800-000-0003");
        addTechnician("Grace Eze", "Smartphone", "City Centre", 4.9, "0800-000-0004");
    }

    private void addTechnician(String name, String specialty, String location, double rating, String phone) {
        Technician technician = new Technician();
        technician.setName(name);
        technician.setSpecialty(specialty);
        technician.setLocation(location);
        technician.setRating(rating);
        technician.setPhone(phone);
        technicianRepository.save(technician);
    }
}