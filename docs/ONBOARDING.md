# Onboarding walkthrough

For the [isolated pilot](PHASE_3B_DEPLOYMENT.md) choose **Job Radar pilot → Open or resume onboarding** in the bound Sheet. In a future approved installation open **Job Radar → Get started**. Each person needs a separate private Sheet and bound script. Do not share a populated copy.

1. **Welcome.** Read the privacy notice. Use Import résumé first to prefill earlier steps, or enter details manually. Existing installations can preview their legacy settings.
2. **Personal details.** Enter only what you want. Check contact spelling, country, professional links and summary. Use HTTPS.
3. **Education.** Add entries as needed. Record academic completion independently from certificate availability. Use four-digit years and YYYY-MM-DD for dates.
4. **Import résumé.** Choose a PDF, DOCX or TXT file, or paste text. Accept the replacement prompt to open Review. Cancel to adjust extracted text on this screen. Importing replaces working résumé sections, retains preferences and domains and leaves the saved version intact. Save a draft before closing. File and paste contents do not persist across navigation.
5. **Experience.** Use separate work and internship entries, one per engagement. Enter Full-time or Part-time explicitly. Check start and end months. Leave missing dates blank.
6. **Skills.** Remove a tag with ×, add a custom term or open the evidence editor to correct category and spelling.
7. **Projects & awards.** Check responsibilities, links, outcomes and proposed domains. Add certifications and other achievements here.
8. **Preferences.** Enter only relevant constraints. Choose Mandatory, Preferred, Optional or Excluded. Leave unknown amounts empty. See the [mapping](PROFILE_MIGRATION.md) before expecting a preference to filter results.
9. **Domains.** Search and enable at least one named domain with title keywords. Set priority and primary or secondary interest. Review can suggest domains after you confirm skills. Enabling is always manual.
10. **Review.** Expand sections and inspect confidence, source and competing values. Edit mistakes. Verify individual fields against the source. The indicator counts name, email, education, skills, projects, active domains and preferences. A partial profile can still be saved.
11. **Save & manage.** Read the summary, confirm the complete profile and select Save verified profile. Reopen to check persistence. The tools section handles JSON export/import, discard, rollback and reset. Your export includes sensitive evidence.

Back and navigation links preserve the working object in memory. **Save draft** records your current step. **Save & continue** records the next step. **Complete onboarding** or rerunning the pilot resumes. Resolve validation errors before confirming. If another window saved first, reopen to get its latest revision.

## Without a custom dialog

On a new private test document run **prepareProfileForm** from the script editor. Use the green cells on Profile starter. Supply a domain name and keywords and type CONFIRM in B8. Run **saveProfileForm** once. This compact starter handles name, city, skills, preferred cities, batch and a domain. It refuses to overwrite an active profile or draft. Existing installations can continue using their Profile tab. Full import and version controls need the desktop dialog. Mobile Sheets may lack scripts, menus or dialogs.
