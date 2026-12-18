# Repository source inventory

Generated with `node scripts/list-repository.mjs`.

This lists the current intended source files, not Git's tracked status. It excludes
dependencies, generated builds, ZIP backups, duplicate extractions, local secrets,
and npm-unused Bun lockfiles. No files are deleted by this command.

1190 files. Regenerate after adding lectures or other files.

```text
website/
+-- .github/
|   \-- workflows/
|       \-- deploy.yml
+-- .idea/
|   +-- .gitignore
|   +-- highlightedFiles.xml
|   +-- modules.xml
|   +-- vcs.xml
|   +-- website.iml
|   \-- workspace.xml
+-- .zed/
|   \-- settings.json
+-- crown/
|   +-- public/
|   |   \-- assets/
|   |       +-- aistudio/
|   |       |   +-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|   |       |   +-- Lect_1_crown_and_brige_4ba1d4a2.pdf
|   |       |   +-- Lect_2_crown_and_bridge__b5d3a6bf.pdf
|   |       |   \-- Lect_3_crown_and_bridge__40783020.pdf
|   |       \-- crown-virtual-lab/
|   |           +-- Bite_Registration_a32164be.pdf
|   |           +-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|   |           +-- Lect_4_12e19f3e.pdf
|   |           +-- Lect_5_4a645c29.pdf
|   |           +-- Lect_6_pontic_7e6e6710.pdf
|   |           +-- Lecture_7__Impression_2024__7eee9057.pdf
|   |           +-- Lecture_7__Tissue_Management__-_manhal.abdulrahman_a3308e24.pdf
|   |           +-- Provisional__temporary__Restorations_46a0b2eb.pdf
|   |           +-- Shade_Selection_f0f9cf15.pdf
|   |           \-- Try-in___Cementation__09efe577.pdf
|   +-- src/
|   |   +-- lectures/
|   |   |   \-- virtual-lab/
|   |   |       +-- components/
|   |   |       |   +-- quiz/
|   |   |       |   |   +-- LectureQuizModule.tsx
|   |   |       |   |   \-- LectureQuizSkeleton.tsx
|   |   |       |   +-- sandboxes/
|   |   |       |   |   +-- ClinicalCaseSandbox.tsx
|   |   |       |   |   +-- DiagnosticPlannerSandbox.tsx
|   |   |       |   |   +-- MaterialComparisonSandbox.tsx
|   |   |       |   |   \-- ProcedureFlowSandbox.tsx
|   |   |       |   +-- three/
|   |   |       |   |   +-- buildLectureScene.ts
|   |   |       |   |   +-- Dental3DSandbox.tsx
|   |   |       |   |   \-- dentalGeometry.ts
|   |   |       |   +-- visuals/
|   |   |       |   |   +-- VisualLearningGrid.tsx
|   |   |       |   |   \-- VisualLearningGridSkeleton.tsx
|   |   |       |   +-- BrandMark.tsx
|   |   |       |   +-- clinicalLabEyebrow.ts
|   |   |       |   \-- ProgressDashboard.tsx
|   |   |       +-- data/
|   |   |       |   +-- lectures.ts
|   |   |       |   +-- lecturesPart1.ts
|   |   |       |   \-- lecturesPart2.ts
|   |   |       +-- store/
|   |   |       |   +-- progress.ts
|   |   |       |   \-- useLabStore.ts
|   |   |       +-- tests/
|   |   |       |   +-- content.test.ts
|   |   |       |   +-- run.mjs
|   |   |       |   +-- store.test.ts
|   |   |       |   \-- three.test.ts
|   |   |       +-- types/
|   |   |       |   \-- lecture.ts
|   |   |       +-- App.tsx
|   |   |       +-- index.css
|   |   |       +-- README.md
|   |   |       +-- registry.ts
|   |   |       \-- sourcePdfs.ts
|   |   +-- provided-lectures/
|   |   |   +-- components/
|   |   |   |   +-- dental3d/
|   |   |   |   |   +-- ThreeViewport.tsx
|   |   |   |   |   \-- toothGeometry.ts
|   |   |   |   +-- lecture1/
|   |   |   |   |   +-- BridgeAnatomy3DSandbox.tsx
|   |   |   |   |   +-- CrownTypes3DSandbox.tsx
|   |   |   |   |   \-- Lecture1Sandboxes2D.tsx
|   |   |   |   +-- lecture2/
|   |   |   |   |   +-- BridgeDesigns3DSandbox.tsx
|   |   |   |   |   +-- Lecture2Sandboxes2D.tsx
|   |   |   |   |   \-- ToothReduction3DSandbox.tsx
|   |   |   |   +-- lecture3/
|   |   |   |   |   +-- CrownRootRatio3DSandbox.tsx
|   |   |   |   |   +-- Lecture3Sandboxes2D.tsx
|   |   |   |   |   \-- RootConfig3DSandbox.tsx
|   |   |   |   +-- PrecisionLogo.tsx
|   |   |   |   +-- QuizModule.tsx
|   |   |   |   \-- SandboxShell.tsx
|   |   |   +-- data/
|   |   |   |   +-- lecture1Data.ts
|   |   |   |   +-- lecture2Data.ts
|   |   |   |   \-- lecture3Data.ts
|   |   |   +-- types/
|   |   |   |   \-- lecture.ts
|   |   |   +-- App.tsx
|   |   |   +-- index.css
|   |   |   \-- main.tsx
|   |   +-- App.tsx
|   |   +-- Foundations.tsx
|   |   +-- index.css
|   |   +-- main.tsx
|   |   \-- navigation.ts
|   +-- .env.example
|   +-- .gitignore
|   +-- index.html
|   +-- metadata.json
|   +-- package-lock.json
|   +-- package.json
|   +-- README.md
|   +-- tsconfig.json
|   \-- vite.config.ts
+-- dental-scope/
|   +-- public/
|   |   +-- models/
|   |   |   +-- teeth/
|   |   |   |   +-- tooth-11.glb
|   |   |   |   +-- tooth-12.glb
|   |   |   |   +-- tooth-13.glb
|   |   |   |   +-- tooth-14.glb
|   |   |   |   +-- tooth-15.glb
|   |   |   |   +-- tooth-16.glb
|   |   |   |   +-- tooth-17.glb
|   |   |   |   +-- tooth-18.glb
|   |   |   |   +-- tooth-21.glb
|   |   |   |   +-- tooth-22.glb
|   |   |   |   +-- tooth-23.glb
|   |   |   |   +-- tooth-24.glb
|   |   |   |   +-- tooth-25.glb
|   |   |   |   +-- tooth-26.glb
|   |   |   |   +-- tooth-27.glb
|   |   |   |   +-- tooth-28.glb
|   |   |   |   +-- tooth-31.glb
|   |   |   |   +-- tooth-32.glb
|   |   |   |   +-- tooth-33.glb
|   |   |   |   +-- tooth-34.glb
|   |   |   |   +-- tooth-35.glb
|   |   |   |   +-- tooth-36.glb
|   |   |   |   +-- tooth-37.glb
|   |   |   |   +-- tooth-38.glb
|   |   |   |   +-- tooth-41.glb
|   |   |   |   +-- tooth-42.glb
|   |   |   |   +-- tooth-43.glb
|   |   |   |   +-- tooth-44.glb
|   |   |   |   +-- tooth-45.glb
|   |   |   |   +-- tooth-46.glb
|   |   |   |   +-- tooth-47.glb
|   |   |   |   \-- tooth-48.glb
|   |   |   +-- context.glb
|   |   |   +-- core.glb
|   |   |   +-- manifest.json
|   |   |   \-- neurovascular.glb
|   |   +-- favicon.ico
|   |   +-- favicon.png
|   |   +-- favicon.svg
|   |   \-- og-image.png
|   +-- src/
|   |   +-- anatomy/
|   |   |   +-- categories.ts
|   |   |   +-- development.test.ts
|   |   |   +-- development.ts
|   |   |   +-- feedback.test.ts
|   |   |   +-- feedbackStructures.ts
|   |   |   +-- nerveViews.test.ts
|   |   |   +-- nerveViews.ts
|   |   |   +-- notation.test.ts
|   |   |   +-- notation.ts
|   |   |   +-- paranasal.ts
|   |   |   +-- passages.ts
|   |   |   +-- registry.ts
|   |   |   +-- structures.test.ts
|   |   |   +-- structures.ts
|   |   |   +-- study.test.ts
|   |   |   +-- surfaceFeatures.ts
|   |   |   +-- triangleBudgets.test.ts
|   |   |   +-- triangleBudgets.ts
|   |   |   \-- types.ts
|   |   +-- app/
|   |   |   +-- about-text.ts
|   |   |   +-- about.ts
|   |   |   +-- contact.test.ts
|   |   |   +-- contact.ts
|   |   |   +-- credits.ts
|   |   |   +-- guide.test.ts
|   |   |   +-- guide.ts
|   |   |   +-- lint.test.ts
|   |   |   +-- repo.test.ts
|   |   |   +-- repo.ts
|   |   |   +-- router.test.ts
|   |   |   +-- router.ts
|   |   |   +-- seo.test.ts
|   |   |   +-- seo.ts
|   |   |   +-- tour.test.ts
|   |   |   +-- tour.ts
|   |   |   +-- tourTargets.test.ts
|   |   |   \-- viewport.ts
|   |   +-- content/
|   |   |   +-- de/
|   |   |   |   +-- structures.json
|   |   |   |   \-- teeth.json
|   |   |   +-- en/
|   |   |   |   +-- structures.json
|   |   |   |   \-- teeth.json
|   |   |   +-- es/
|   |   |   |   +-- structures.json
|   |   |   |   \-- teeth.json
|   |   |   +-- la/
|   |   |   |   +-- structures.json
|   |   |   |   \-- teeth.json
|   |   |   +-- sv/
|   |   |   |   +-- structures.json
|   |   |   |   \-- teeth.json
|   |   |   +-- canal-counts.json
|   |   |   +-- canalFrequency.ts
|   |   |   +-- content.ts
|   |   |   +-- coverage.test.ts
|   |   |   +-- descriptionCoverage.ts
|   |   |   +-- developmentAnatomy.ts
|   |   |   +-- feedbackAnatomy.ts
|   |   |   +-- hyoidAttachments.ts
|   |   |   +-- supportingAnatomy.ts
|   |   |   +-- toothGuides.test.ts
|   |   |   +-- toothGuides.ts
|   |   |   \-- vesselReferences.ts
|   |   +-- engine/
|   |   |   +-- animator.ts
|   |   |   +-- assets.test.ts
|   |   |   +-- assets.ts
|   |   |   +-- camera.test.ts
|   |   |   +-- camera.ts
|   |   |   +-- DevelopmentScene.test.ts
|   |   |   +-- DevelopmentScene.ts
|   |   |   +-- Engine.test.ts
|   |   |   +-- Engine.ts
|   |   |   +-- explode.test.ts
|   |   |   +-- explode.ts
|   |   |   +-- framing.test.ts
|   |   |   +-- framing.ts
|   |   |   +-- jawMotion.ts
|   |   |   +-- labelPoint.test.ts
|   |   |   +-- labelPoint.ts
|   |   |   +-- labels.ts
|   |   |   +-- layout.test.ts
|   |   |   +-- layout.ts
|   |   |   +-- materials.test.ts
|   |   |   +-- materials.ts
|   |   |   +-- recede.test.ts
|   |   |   +-- recede.ts
|   |   |   +-- renderQuality.test.ts
|   |   |   +-- renderQuality.ts
|   |   |   +-- section.ts
|   |   |   +-- selection.test.ts
|   |   |   +-- SurfaceFeatureLayer.test.ts
|   |   |   +-- SurfaceFeatureLayer.ts
|   |   |   +-- toothShading.test.ts
|   |   |   \-- toothShading.ts
|   |   +-- i18n/
|   |   |   +-- anatomy.ts
|   |   |   +-- contact.ts
|   |   |   +-- de.ts
|   |   |   +-- development.ts
|   |   |   +-- en.ts
|   |   |   +-- es.ts
|   |   |   +-- exploration.ts
|   |   |   +-- feedback.ts
|   |   |   +-- feedbackNames.ts
|   |   |   +-- i18n.test.ts
|   |   |   +-- index.ts
|   |   |   +-- interface.ts
|   |   |   +-- la.ts
|   |   |   +-- lang.ts
|   |   |   +-- quiz.ts
|   |   |   +-- study.ts
|   |   |   +-- sv.ts
|   |   |   \-- tour.ts
|   |   +-- modes/
|   |   |   +-- modes.test.ts
|   |   |   +-- modes.ts
|   |   |   +-- quiz.test.ts
|   |   |   \-- quiz.ts
|   |   +-- search/
|   |   |   +-- search.test.ts
|   |   |   \-- search.ts
|   |   +-- state/
|   |   |   +-- dissectLevels.test.ts
|   |   |   +-- dissectLevels.ts
|   |   |   +-- sceneTransitions.ts
|   |   |   +-- store.test.ts
|   |   |   +-- store.ts
|   |   |   +-- visibility.test.ts
|   |   |   \-- visibility.ts
|   |   +-- styles/
|   |   |   +-- app.css
|   |   |   +-- precision-dental.css
|   |   |   \-- tokens.css
|   |   +-- ui/
|   |   |   +-- flags/
|   |   |   |   \-- es.png
|   |   |   +-- App.tsx
|   |   |   +-- CameraControls.tsx
|   |   |   +-- CanalFrequency.tsx
|   |   |   +-- ContactDialog.tsx
|   |   |   +-- context.ts
|   |   |   +-- CreditsDialog.tsx
|   |   |   +-- DetailPanel.tsx
|   |   |   +-- DevelopmentControls.tsx
|   |   |   +-- Dock.tsx
|   |   |   +-- GuidedTour.tsx
|   |   |   +-- HyoidConnections.tsx
|   |   |   +-- icons.tsx
|   |   |   +-- JawMotionControls.tsx
|   |   |   +-- LanguageSwitcher.tsx
|   |   |   +-- LayersPanel.tsx
|   |   |   +-- NerveControls.tsx
|   |   |   +-- Overlays.tsx
|   |   |   +-- PanelHandle.tsx
|   |   |   +-- QuizMode.tsx
|   |   |   +-- SearchPanel.tsx
|   |   |   +-- SinusControls.tsx
|   |   |   +-- StructureTree.test.ts
|   |   |   +-- StructureTree.tsx
|   |   |   +-- SurfaceFeatureControls.tsx
|   |   |   +-- TopBar.tsx
|   |   |   +-- useKeyboard.ts
|   |   |   +-- useViewportInsets.ts
|   |   |   \-- VesselControls.tsx
|   |   +-- main.tsx
|   |   \-- vite-env.d.ts
|   +-- .gitignore
|   +-- AGENTS.md
|   +-- CODE_OF_CONDUCT.md
|   +-- CONTRIBUTING.md
|   +-- CREDITS.md
|   +-- eslint.config.mjs
|   +-- index.html
|   +-- LICENSE
|   +-- package-lock.json
|   +-- package.json
|   +-- playwright.config.ts
|   +-- README.md
|   +-- tsconfig.eslint.json
|   +-- tsconfig.json
|   +-- UPSTREAM.md
|   \-- vite.config.ts
+-- endo-1-main/
|   +-- public/
|   |   \-- assets/
|   |       +-- endo-curriculum/
|   |       |   \-- aistudio/
|   |       |       +-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|   |       |       +-- Endodontic_Radiography_lec_4_3d110457.pdf
|   |       |       +-- Lecture_4.pdf_intra_canal_bd9ce3c6.pdf
|   |       |       +-- Lecture_5__2__d85cde41.pdf
|   |       |       +-- Lecture_7_0b8100ae.pdf
|   |       |       +-- Lecture_8_4641b218.pdf
|   |       |       +-- Lecture_9_74931c72.pdf
|   |       |       \-- workinglength.pdf_lec_3_3b4f5f88.pdf
|   |       \-- endo-studio/
|   |           \-- aistudio/
|   |               +-- endo_10_65a2396e.pdf
|   |               +-- endo_11_22d06132.pdf
|   |               +-- endo_13_e634a21f.pdf
|   |               \-- micro_lec_12_endo_bdc4d217.pdf
|   +-- src/
|   |   +-- components/
|   |   |   +-- CaseSimulator.tsx
|   |   |   +-- ClinicalExamExplorer.tsx
|   |   |   +-- ClinicalTestStation.tsx
|   |   |   +-- CrackedToothDetectives.tsx
|   |   |   +-- DifferentialDiagnosisComparator.tsx
|   |   |   +-- HydrodynamicTubuleLab.tsx
|   |   |   +-- IntrapulpalPressureChamber.tsx
|   |   |   +-- LayerControls.tsx
|   |   |   +-- LectureNotesPanel.tsx
|   |   |   +-- NeuroActionPotentialLab.tsx
|   |   |   +-- PainDiagnosisExplorer.tsx
|   |   |   +-- PrecisionDentalLogo.tsx
|   |   |   \-- ThreeCanvas.tsx
|   |   +-- data/
|   |   |   +-- lectureData.ts
|   |   |   \-- painMnemonics.ts
|   |   +-- lectures/
|   |   |   +-- additional-10-13/
|   |   |   |   +-- components/
|   |   |   |   |   +-- shared/
|   |   |   |   |   |   +-- QuizSandbox.tsx
|   |   |   |   |   |   \-- SandboxFrame.tsx
|   |   |   |   |   +-- three/
|   |   |   |   |   |   \-- ThreeSandboxStage.tsx
|   |   |   |   |   \-- BrandMark.tsx
|   |   |   |   +-- data/
|   |   |   |   |   \-- lecturesMeta.ts
|   |   |   |   +-- lectures/
|   |   |   |   |   +-- lecture-10/
|   |   |   |   |   |   +-- components/
|   |   |   |   |   |   |   +-- DentinHydration2DSandbox.tsx
|   |   |   |   |   |   |   +-- FerruleFatigue2DSandbox.tsx
|   |   |   |   |   |   |   +-- PostCalibrator2DSandbox.tsx
|   |   |   |   |   |   |   +-- PostFerrule3DSandbox.tsx
|   |   |   |   |   |   |   +-- ProcedureQuiz2DSandbox.tsx
|   |   |   |   |   |   |   \-- ToothLossStrategy3DSandbox.tsx
|   |   |   |   |   |   +-- data/
|   |   |   |   |   |   |   \-- lecture10Data.ts
|   |   |   |   |   |   \-- Lecture10View.tsx
|   |   |   |   |   +-- lecture-11/
|   |   |   |   |   |   +-- components/
|   |   |   |   |   |   |   +-- DifferentialMatrix2DSandbox.tsx
|   |   |   |   |   |   |   +-- EndoPerioLesions3DSandbox.tsx
|   |   |   |   |   |   |   +-- PalatogingivalGroove2DSandbox.tsx
|   |   |   |   |   |   |   +-- PerforationResection3DSandbox.tsx
|   |   |   |   |   |   |   +-- TriageQuiz2DSandbox.tsx
|   |   |   |   |   |   |   \-- VirtualProbe2DSandbox.tsx
|   |   |   |   |   |   +-- data/
|   |   |   |   |   |   |   \-- lecture11Data.ts
|   |   |   |   |   |   \-- Lecture11View.tsx
|   |   |   |   |   +-- lecture-12/
|   |   |   |   |   |   +-- components/
|   |   |   |   |   |   |   +-- BiofilmMatrix3DSandbox.tsx
|   |   |   |   |   |   |   +-- CanalGradient3DSandbox.tsx
|   |   |   |   |   |   |   +-- InfectionRoutes2DSandbox.tsx
|   |   |   |   |   |   |   +-- MedicamentsAntibiotics2DSandbox.tsx
|   |   |   |   |   |   |   +-- MicrobeClassifierQuiz2DSandbox.tsx
|   |   |   |   |   |   |   \-- PadMechanism2DSandbox.tsx
|   |   |   |   |   |   +-- data/
|   |   |   |   |   |   |   \-- lecture12Data.ts
|   |   |   |   |   |   \-- Lecture12View.tsx
|   |   |   |   |   \-- lecture-13/
|   |   |   |   |       +-- components/
|   |   |   |   |       |   +-- BleachingRedox2DSandbox.tsx
|   |   |   |   |       |   +-- ContraindicationsQuiz2DSandbox.tsx
|   |   |   |   |       |   +-- Discoloration3DSandbox.tsx
|   |   |   |   |       |   +-- DiscolorationMatrix2DSandbox.tsx
|   |   |   |   |       |   +-- ProtocolEffects2DSandbox.tsx
|   |   |   |   |       |   \-- WalkingBleach3DSandbox.tsx
|   |   |   |   |       +-- data/
|   |   |   |   |       |   \-- lecture13Data.ts
|   |   |   |   |       \-- Lecture13View.tsx
|   |   |   |   +-- types/
|   |   |   |   |   \-- lecture.ts
|   |   |   |   \-- utils/
|   |   |   |       \-- dentalGeometry.ts
|   |   |   +-- curriculum/
|   |   |   |   +-- components/
|   |   |   |   |   +-- sandboxes2d/
|   |   |   |   |   |   +-- Lecture2DSandboxes.tsx
|   |   |   |   |   |   \-- QuizAndCaseModule.tsx
|   |   |   |   |   +-- sandboxes3d/
|   |   |   |   |   |   +-- Emergencies3DSandboxes.tsx
|   |   |   |   |   |   +-- FillingMaterials3DSandboxes.tsx
|   |   |   |   |   |   +-- InstrumentsI3DSandboxes.tsx
|   |   |   |   |   |   +-- InstrumentsII3DSandboxes.tsx
|   |   |   |   |   |   +-- Obturation3DSandboxes.tsx
|   |   |   |   |   |   +-- Radiography3DSandboxes.tsx
|   |   |   |   |   |   \-- WorkingLength3DSandboxes.tsx
|   |   |   |   |   +-- BrandLogo.tsx
|   |   |   |   |   +-- LectureWorkspace.tsx
|   |   |   |   |   +-- ProgressOverviewModal.tsx
|   |   |   |   |   \-- ThreeSandboxShell.tsx
|   |   |   |   +-- data/
|   |   |   |   |   +-- lectures.ts
|   |   |   |   |   \-- quizzesAndCases.ts
|   |   |   |   +-- tests/
|   |   |   |   |   +-- curriculum.test.tsx
|   |   |   |   |   +-- run.mjs
|   |   |   |   |   \-- three-mock.ts
|   |   |   |   +-- three/
|   |   |   |   |   +-- dentalGeometry.ts
|   |   |   |   |   \-- studioEngine.ts
|   |   |   |   +-- types/
|   |   |   |   |   \-- lecture.ts
|   |   |   |   +-- App.tsx
|   |   |   |   +-- curriculum.css
|   |   |   |   +-- LectureNumberContext.tsx
|   |   |   |   +-- progress.ts
|   |   |   |   \-- README.md
|   |   |   +-- lecture-02/
|   |   |   |   +-- components/
|   |   |   |   |   +-- GrandVisualizerSandbox.tsx
|   |   |   |   |   +-- MandibularSandbox.tsx
|   |   |   |   |   +-- MaxillarySupplementalSandbox.tsx
|   |   |   |   |   +-- NeurophysiologySandbox.tsx
|   |   |   |   |   +-- PharmacologySandbox.tsx
|   |   |   |   |   \-- ReferredPainSandbox.tsx
|   |   |   |   \-- App.tsx
|   |   |   \-- AdditionalEndodonticsLecture.tsx
|   |   +-- types/
|   |   |   \-- endodontics.ts
|   |   +-- App.tsx
|   |   +-- index.css
|   |   +-- Lecture01.tsx
|   |   \-- main.tsx
|   +-- .env.example
|   +-- .gitignore
|   +-- index.html
|   +-- metadata.json
|   +-- package-lock.json
|   +-- package.json
|   +-- README.md
|   +-- tsconfig.json
|   \-- vite.config.ts
+-- oral surgery/
|   +-- public/
|   |   \-- assets/
|   |       +-- aistudio/
|   |       |   +-- Benign_cystic_lesion_of_the_oral_cavity_d06d000f.pdf
|   |       |   +-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|   |       |   +-- Orofacial_pain_b40067f7.pdf
|   |       |   +-- Preprosthetic_Surgery_c24d83c5.pdf
|   |       |   +-- Trauma_1_new_a9fe0591.pdf
|   |       |   +-- TRAUMA_2_caf9c057.pdf
|   |       |   +-- trauma_3_b8e1f7e0.pdf
|   |       |   \-- TRAUMA_4_ea84f2f4.pdf
|   |       +-- omfs-17-22/
|   |       |   +-- lec_18_91bffb56.pdf
|   |       |   +-- lec_19_351ece34.pdf
|   |       |   +-- lec_20_cfbb4a83.pdf
|   |       |   +-- lec_21_d1244ac9.pdf
|   |       |   +-- lec_22_ba98fd5a.pdf
|   |       |   \-- Vascular_Anomalies_lec_17_b6946538.pdf
|   |       \-- oral-surgery-10-16/
|   |           +-- dental_implant_lec_14_79ae178e.pdf
|   |           +-- Laser_lec_10_2a20dc30.pdf
|   |           +-- Odontogenic_Diseases_lec_11_bb5c335d.pdf
|   |           +-- oral_cancer_12_641813c2.pdf
|   |           +-- oral_cancer_2_lec_13_5864a136.pdf
|   |           +-- Principles_of_reconstructive_lec_15_72aeccf0.pdf
|   |           \-- Principles_of_reconstructive_surgery_2_lec_16_94033353.pdf
|   +-- src/
|   |   +-- components/
|   |   |   +-- three/
|   |   |   |   +-- sandboxes/
|   |   |   |   |   +-- CystThreeSandboxes.tsx
|   |   |   |   |   +-- PainThreeSandboxes.tsx
|   |   |   |   |   +-- PreprostheticThreeSandboxes.tsx
|   |   |   |   |   +-- Trauma1ThreeSandboxes.tsx
|   |   |   |   |   +-- Trauma2ThreeSandboxes.tsx
|   |   |   |   |   +-- Trauma3ThreeSandboxes.tsx
|   |   |   |   |   \-- Trauma4ThreeSandboxes.tsx
|   |   |   |   +-- anatomyBuilders.ts
|   |   |   |   +-- materials.ts
|   |   |   |   \-- ThreeStage.tsx
|   |   |   +-- twoD/
|   |   |   |   +-- Lecture1Labs.tsx
|   |   |   |   +-- Lecture2Labs.tsx
|   |   |   |   +-- Lecture3Labs.tsx
|   |   |   |   +-- Lecture4Labs.tsx
|   |   |   |   +-- Lecture5Labs.tsx
|   |   |   |   +-- Lecture6Labs.tsx
|   |   |   |   \-- Lecture7Labs.tsx
|   |   |   +-- BrandReferenceDrawer.tsx
|   |   |   +-- DiagnosticSimulator.tsx
|   |   |   +-- Lecture1.tsx
|   |   |   +-- Lecture2.tsx
|   |   |   +-- LectureClassification.tsx
|   |   |   +-- LectureExam.tsx
|   |   |   +-- LectureIntro.tsx
|   |   |   +-- LectureManagement.tsx
|   |   |   +-- LectureQuiz.tsx
|   |   |   +-- LectureSpecial.tsx
|   |   |   +-- Navigation.tsx
|   |   |   +-- PrecisionLogo.tsx
|   |   |   +-- QuizEngine.tsx
|   |   |   \-- UI.tsx
|   |   +-- data/
|   |   |   \-- lecturesMeta.ts
|   |   +-- omfs-17-22/
|   |   |   +-- components/
|   |   |   |   +-- three/
|   |   |   |   |   +-- proceduralTextures.ts
|   |   |   |   |   \-- ThreeSandboxViewport.tsx
|   |   |   |   +-- PrecisionLogo.tsx
|   |   |   |   \-- SandboxShells.tsx
|   |   |   +-- data/
|   |   |   |   \-- lecturesMeta.ts
|   |   |   +-- lectures/
|   |   |   |   +-- lecture17/
|   |   |   |   |   +-- Lecture17View.tsx
|   |   |   |   |   +-- Sandbox3D17A.tsx
|   |   |   |   |   +-- Sandbox3D17B.tsx
|   |   |   |   |   \-- Sandboxes2D17.tsx
|   |   |   |   +-- lecture18/
|   |   |   |   |   +-- Lecture18View.tsx
|   |   |   |   |   +-- Sandbox3D18A.tsx
|   |   |   |   |   +-- Sandbox3D18B.tsx
|   |   |   |   |   \-- Sandboxes2D18.tsx
|   |   |   |   +-- lecture19/
|   |   |   |   |   +-- Lecture19View.tsx
|   |   |   |   |   +-- Sandbox3D19A.tsx
|   |   |   |   |   +-- Sandbox3D19B.tsx
|   |   |   |   |   \-- Sandboxes2D19.tsx
|   |   |   |   +-- lecture20/
|   |   |   |   |   +-- Lecture20View.tsx
|   |   |   |   |   +-- Sandbox3D20A.tsx
|   |   |   |   |   +-- Sandbox3D20B.tsx
|   |   |   |   |   \-- Sandboxes2D20.tsx
|   |   |   |   +-- lecture21/
|   |   |   |   |   +-- Lecture21View.tsx
|   |   |   |   |   +-- Sandbox3D21A.tsx
|   |   |   |   |   +-- Sandbox3D21B.tsx
|   |   |   |   |   \-- Sandboxes2D21.tsx
|   |   |   |   \-- lecture22/
|   |   |   |       +-- Lecture22View.tsx
|   |   |   |       +-- Sandbox3D22A.tsx
|   |   |   |       +-- Sandbox3D22B.tsx
|   |   |   |       \-- Sandboxes2D22.tsx
|   |   |   +-- types/
|   |   |   |   \-- lecture.ts
|   |   |   \-- App.tsx
|   |   +-- oral-surgery-10-16/
|   |   |   +-- components/
|   |   |   |   +-- LectureShell.tsx
|   |   |   |   +-- PrecisionLogo.tsx
|   |   |   |   +-- QuizPanel.tsx
|   |   |   |   \-- ThreeViewport.tsx
|   |   |   +-- data/
|   |   |   |   \-- lecturesData.ts
|   |   |   +-- lectures/
|   |   |   |   +-- lecture-10/
|   |   |   |   |   \-- Lecture10View.tsx
|   |   |   |   +-- lecture-11/
|   |   |   |   |   \-- Lecture11View.tsx
|   |   |   |   +-- lecture-12/
|   |   |   |   |   \-- Lecture12View.tsx
|   |   |   |   +-- lecture-13/
|   |   |   |   |   \-- Lecture13View.tsx
|   |   |   |   +-- lecture-14/
|   |   |   |   |   \-- Lecture14View.tsx
|   |   |   |   +-- lecture-15/
|   |   |   |   |   \-- Lecture15View.tsx
|   |   |   |   \-- lecture-16/
|   |   |   |       \-- Lecture16View.tsx
|   |   |   +-- types/
|   |   |   |   \-- lecture.ts
|   |   |   +-- utils/
|   |   |   |   \-- threeHelpers.ts
|   |   |   \-- App.tsx
|   |   +-- types/
|   |   |   \-- lecture.ts
|   |   +-- App.tsx
|   |   +-- index.css
|   |   +-- LegacyApp.tsx
|   |   +-- main.tsx
|   |   \-- StudioApp.tsx
|   +-- .env.example
|   +-- .gitignore
|   +-- index.html
|   +-- metadata.json
|   +-- package-lock.json
|   +-- package.json
|   +-- README.md
|   +-- tsconfig.json
|   \-- vite.config.ts
+-- oral-med-12-main/
|   +-- lecture-1-10/
|   |   +-- public/
|   |   |   \-- assets/
|   |   |       \-- aistudio/
|   |   |           +-- 1_36165713.pdf
|   |   |           +-- 10_e75e6ba1.pdf
|   |   |           +-- 2_46dabbf2.pdf
|   |   |           +-- 3_5193f14e.pdf
|   |   |           +-- 4_141bfc41.pdf
|   |   |           +-- 5_9e792a21.pdf
|   |   |           +-- 6_bac30f50.pdf
|   |   |           +-- 7_4f13f7cb.pdf
|   |   |           +-- 8_ccf66081.pdf
|   |   |           +-- 9_15f9f771.pdf
|   |   |           \-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|   |   +-- src/
|   |   |   +-- components/
|   |   |   |   +-- three/
|   |   |   |   |   +-- scenes/
|   |   |   |   |   |   +-- index.ts
|   |   |   |   |   |   +-- lec1To3Scenes.ts
|   |   |   |   |   |   +-- lec4To6Scenes.ts
|   |   |   |   |   |   +-- lec7To8Scenes.ts
|   |   |   |   |   |   \-- lec9To10Scenes.ts
|   |   |   |   |   +-- dentalMaterials.ts
|   |   |   |   |   \-- ThreeViewport.tsx
|   |   |   |   +-- BrandLogo.tsx
|   |   |   |   +-- Header.tsx
|   |   |   |   \-- LectureTabs.tsx
|   |   |   +-- data/
|   |   |   |   \-- lecturesMeta.ts
|   |   |   +-- lectures/
|   |   |   |   +-- components/
|   |   |   |   |   \-- SandboxPrimitives.tsx
|   |   |   |   +-- Lec01Sandboxes.tsx
|   |   |   |   +-- Lec02Sandboxes.tsx
|   |   |   |   +-- Lec03Sandboxes.tsx
|   |   |   |   +-- Lec04Sandboxes.tsx
|   |   |   |   +-- Lec05Sandboxes.tsx
|   |   |   |   +-- Lec06Sandboxes.tsx
|   |   |   |   +-- Lec07Sandboxes.tsx
|   |   |   |   +-- Lec08Sandboxes.tsx
|   |   |   |   +-- Lec09Sandboxes.tsx
|   |   |   |   +-- Lec10Sandboxes.tsx
|   |   |   |   \-- LectureShell.tsx
|   |   |   +-- types/
|   |   |   |   \-- lecture.ts
|   |   |   +-- App.tsx
|   |   |   +-- index.css
|   |   |   \-- main.tsx
|   |   +-- .env.example
|   |   +-- .gitignore
|   |   +-- index.html
|   |   +-- package-lock.json
|   |   +-- package.json
|   |   +-- tsconfig.json
|   |   \-- vite.config.ts
|   +-- lecture-11-20/
|   |   +-- public/
|   |   |   \-- assets/
|   |   |       \-- aistudio/
|   |   |           +-- 11_and_12_9bc03851.pdf
|   |   |           +-- 12_4cbe5ae2.pdf
|   |   |           +-- 13_5a091e97.pdf
|   |   |           +-- 15_fc1f2612.txt
|   |   |           +-- 16_and_17_8242a562.pdf
|   |   |           +-- 18_and_19_baba599a.pdf
|   |   |           +-- 20_6d68ea00.pdf
|   |   |           \-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|   |   +-- src/
|   |   |   +-- components/
|   |   |   |   +-- AppHeader.tsx
|   |   |   |   +-- LectureScaffold.tsx
|   |   |   |   +-- LectureTabBar.tsx
|   |   |   |   +-- PrecisionLogo.tsx
|   |   |   |   +-- SandboxShell.tsx
|   |   |   |   \-- ThreeViewport.tsx
|   |   |   +-- data/
|   |   |   |   \-- lecturesMeta.ts
|   |   |   +-- lectures/
|   |   |   |   +-- lec11_12/
|   |   |   |   |   \-- Lecture11_12.tsx
|   |   |   |   +-- lec12/
|   |   |   |   |   \-- Lecture12.tsx
|   |   |   |   +-- lec13/
|   |   |   |   |   \-- Lecture13.tsx
|   |   |   |   +-- lec15/
|   |   |   |   |   \-- Lecture15.tsx
|   |   |   |   +-- lec16_17/
|   |   |   |   |   \-- Lecture16_17.tsx
|   |   |   |   +-- lec18_19/
|   |   |   |   |   \-- Lecture18_19.tsx
|   |   |   |   \-- lec20/
|   |   |   |       \-- Lecture20.tsx
|   |   |   +-- types/
|   |   |   |   \-- lecture.ts
|   |   |   +-- App.tsx
|   |   |   +-- index.css
|   |   |   \-- main.tsx
|   |   +-- .env.example
|   |   +-- .gitignore
|   |   +-- index.html
|   |   +-- package-lock.json
|   |   +-- package.json
|   |   +-- tsconfig.json
|   |   \-- vite.config.ts
|   +-- lecture-21-29/
|   |   +-- public/
|   |   |   \-- assets/
|   |   |       \-- aistudio/
|   |   |           +-- 21_90250fed.pdf
|   |   |           +-- 22_2f8eec07.pdf
|   |   |           +-- 23_98e8d311.pdf
|   |   |           +-- 24_efce5588.pdf
|   |   |           +-- 25_2f7f9d28.pdf
|   |   |           +-- 26_b1b9b534.pdf
|   |   |           +-- 27_8470159f.pdf
|   |   |           +-- 28_9b72dc20.pdf
|   |   |           +-- 29_adf18638.pdf
|   |   |           \-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|   |   +-- src/
|   |   |   +-- components/
|   |   |   |   +-- sandboxes2d/
|   |   |   |   |   +-- index.tsx
|   |   |   |   |   +-- Lec21Sandboxes2D.tsx
|   |   |   |   |   +-- Lec22Sandboxes2D.tsx
|   |   |   |   |   +-- Lec23Sandboxes2D.tsx
|   |   |   |   |   +-- Lec24Sandboxes2D.tsx
|   |   |   |   |   +-- Lec25Sandboxes2D.tsx
|   |   |   |   |   +-- Lec26Sandboxes2D.tsx
|   |   |   |   |   +-- Lec27Sandboxes2D.tsx
|   |   |   |   |   +-- Lec28Sandboxes2D.tsx
|   |   |   |   |   \-- Lec29Sandboxes2D.tsx
|   |   |   |   +-- three/
|   |   |   |   |   +-- anatomyHelpers.ts
|   |   |   |   |   \-- ThreeSandboxShell.tsx
|   |   |   |   +-- PrecisionDentalLogo.tsx
|   |   |   |   \-- QuizPanel.tsx
|   |   |   +-- data/
|   |   |   |   \-- lecturesData.ts
|   |   |   +-- lectures/
|   |   |   |   \-- scenes3d/
|   |   |   |       +-- index.ts
|   |   |   |       +-- lec21Scenes.ts
|   |   |   |       +-- lec22Scenes.ts
|   |   |   |       +-- lec23Scenes.ts
|   |   |   |       +-- lec24Scenes.ts
|   |   |   |       +-- lec25Scenes.ts
|   |   |   |       +-- lec26Scenes.ts
|   |   |   |       +-- lec27Scenes.ts
|   |   |   |       +-- lec28Scenes.ts
|   |   |   |       \-- lec29Scenes.ts
|   |   |   +-- types/
|   |   |   |   \-- lecture.ts
|   |   |   +-- App.tsx
|   |   |   +-- index.css
|   |   |   \-- main.tsx
|   |   +-- .env.example
|   |   +-- .gitignore
|   |   +-- index.html
|   |   +-- package-lock.json
|   |   +-- package.json
|   |   +-- tsconfig.json
|   |   \-- vite.config.ts
|   +-- oral-med-12-main/
|   |   \-- src/
|   |       +-- components/
|   |       |   +-- 2d/
|   |       |   +-- 3d/
|   |       |   +-- brand/
|   |       |   +-- dashboard/
|   |       |   +-- lecture1/
|   |       |   +-- modules/
|   |       |   +-- navigation/
|   |       |   +-- procedures/
|   |       |   +-- sandboxes/
|   |       |   +-- study/
|   |       |   \-- ui/
|   |       +-- context/
|   |       +-- data/
|   |       +-- services/
|   |       \-- types/
|   \-- portal/
|       +-- src/
|       |   +-- App.tsx
|       |   +-- index.css
|       |   \-- main.tsx
|       +-- index.html
|       +-- package-lock.json
|       +-- package.json
|       +-- tsconfig.json
|       \-- vite.config.ts
+-- oral-med-explorer/
|   +-- public/
|   |   \-- assets/
|   |       \-- aistudio/
|   \-- src/
|       +-- assets/
|       |   \-- images/
|       +-- components/
|       |   +-- lecture/
|       |   \-- three/
|       +-- data/
|       |   \-- lectures/
|       +-- hooks/
|       +-- store/
|       \-- types/
+-- orthodontics-main/
|   \-- orthodontics-main/
|       +-- public/
|       |   \-- assets/
|       |       +-- orthodontics-04-07/
|       |       |   +-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|       |       |   +-- Ortho.4._new_b8f99839.pdf
|       |       |   +-- Ortho.5._neew_d0193574.pdf
|       |       |   +-- Ortho.6._new_c554aea8.pdf
|       |       |   \-- Ortho.7._new_c29a5c2c.pdf
|       |       \-- orthodontics-studio/
|       |           +-- ortho__10__d9dd0dd0.pdf
|       |           +-- ortho__11__9d877041.pdf
|       |           +-- ortho__12__254f0995.pdf
|       |           +-- ortho__13__630a6307.pdf
|       |           +-- ortho__14__ae524802.pdf
|       |           +-- ortho__15__a3bc6456.pdf
|       |           +-- ortho__16__aa33ec2b.pdf
|       |           +-- ortho__17__dc48953c.pdf
|       |           +-- ortho__18__7ad660f2.pdf
|       |           +-- ortho__19__1af5d1bd.pdf
|       |           +-- ortho__20__5bfce389.pdf
|       |           +-- ortho__21__d2a5e4b6.pdf
|       |           +-- ortho__23__19b38231.pdf
|       |           +-- ortho__24__2bfd8882.pdf
|       |           +-- ortho__25__83cea326.pdf
|       |           +-- ortho__26__0af06ba3.pdf
|       |           +-- ortho__28__ebaab0e0.pdf
|       |           +-- ortho__9__961a28d4.pdf
|       |           +-- ortho_28__29__e1e8e360.pdf
|       |           +-- ortho_8__22__f7d9a53e.pdf
|       |           +-- ortho_lec_21__30__5f0d7512.pdf
|       |           \-- ortho_lec_26__27___a70ac0c0.pdf
|       +-- src/
|       |   +-- components/
|       |   |   +-- clinical/
|       |   |   |   +-- ClinicalCaseSimulator.tsx
|       |   |   |   \-- ExamQuizModule.tsx
|       |   |   +-- common/
|       |   |   |   +-- AcademyOverview.tsx
|       |   |   |   +-- BrandHeader.tsx
|       |   |   |   \-- BrandLogo.tsx
|       |   |   +-- lab/
|       |   |   |   \-- VirtualLabView.tsx
|       |   |   +-- lecture1_2/
|       |   |   |   \-- Lecture1And2View.tsx
|       |   |   +-- lecture3/
|       |   |   |   \-- Lecture3View.tsx
|       |   |   +-- three/
|       |   |   |   +-- ThreeCraniofacialProfileScene.tsx
|       |   |   |   \-- ThreeDentalArchScene.tsx
|       |   |   \-- tools/
|       |   |       +-- BsiIncisorSimulator.tsx
|       |   |       +-- CephalometricCaliper.tsx
|       |   |       \-- SmileAestheticAnalyzer.tsx
|       |   +-- lectures/
|       |   |   +-- lectures-04-07/
|       |   |   |   +-- components/
|       |   |   |   |   +-- common/
|       |   |   |   |   |   +-- BrandLogo.tsx
|       |   |   |   |   |   +-- KnowledgeCheck.tsx
|       |   |   |   |   |   +-- SandboxShell.tsx
|       |   |   |   |   |   \-- ThreeViewport.tsx
|       |   |   |   |   \-- lectures/
|       |   |   |   |       +-- lecture4/
|       |   |   |   |       |   +-- Lecture4View.tsx
|       |   |   |   |       |   +-- Tmd2DEtiologySandbox.tsx
|       |   |   |   |       |   +-- Tmd2DPalpationSandbox.tsx
|       |   |   |   |       |   +-- Tmd2DProtocolSandbox.tsx
|       |   |   |   |       |   +-- Tmd2DSoundsSandbox.tsx
|       |   |   |   |       |   \-- Tmd3DSandbox.tsx
|       |   |   |   |       +-- lecture5/
|       |   |   |   |       |   +-- Ceph2DAnteroposteriorSandbox.tsx
|       |   |   |   |       |   +-- Ceph2DLandmarksSandbox.tsx
|       |   |   |   |       |   +-- Ceph2DSoftTissueSuperimpositionSandbox.tsx
|       |   |   |   |       |   +-- Ceph2DVerticalIncisorSandbox.tsx
|       |   |   |   |       |   +-- Ceph3DSandbox.tsx
|       |   |   |   |       |   \-- Lecture5View.tsx
|       |   |   |   |       +-- lecture6/
|       |   |   |   |       |   +-- Lecture6View.tsx
|       |   |   |   |       |   +-- Opg2DAnatomySandbox.tsx
|       |   |   |   |       |   +-- Opg2DCasesModalitiesSandbox.tsx
|       |   |   |   |       |   +-- Opg2DGhostArtifactSandbox.tsx
|       |   |   |   |       |   +-- Opg2DStepsSandbox.tsx
|       |   |   |   |       |   \-- Opg3DSandbox.tsx
|       |   |   |   |       \-- lecture7/
|       |   |   |   |           +-- Lecture7View.tsx
|       |   |   |   |           +-- Models2DBoltonSandbox.tsx
|       |   |   |   |           +-- Models2DCareyHoweSandbox.tsx
|       |   |   |   |           +-- Models2DMixedDentitionSandbox.tsx
|       |   |   |   |           +-- Models2DPontKorkhausSandbox.tsx
|       |   |   |   |           \-- Models3DSandbox.tsx
|       |   |   |   +-- data/
|       |   |   |   |   +-- assets.ts
|       |   |   |   |   \-- lecturesMeta.ts
|       |   |   |   +-- types/
|       |   |   |   |   \-- lecture.ts
|       |   |   |   +-- App.tsx
|       |   |   |   +-- content.css
|       |   |   |   +-- content.test.mjs
|       |   |   |   \-- README.md
|       |   |   \-- lectures-08-30/
|       |   |       +-- src/
|       |   |       |   +-- components/
|       |   |       |   |   +-- sandboxes2d/
|       |   |       |   |   |   +-- CalculatorSandbox2D.tsx
|       |   |       |   |   |   +-- CompareSandbox2D.tsx
|       |   |       |   |   |   +-- DecisionSandbox2D.tsx
|       |   |       |   |   |   +-- DiagramSandbox2D.tsx
|       |   |       |   |   |   +-- DiagramVisualSvg.tsx
|       |   |       |   |   |   +-- QuizSandbox2D.tsx
|       |   |       |   |   |   +-- Sandbox2DContainer.tsx
|       |   |       |   |   |   \-- SequenceSandbox2D.tsx
|       |   |       |   |   +-- three/
|       |   |       |   |   |   \-- ThreeSandboxCard.tsx
|       |   |       |   |   \-- LectureView.tsx
|       |   |       |   +-- data/
|       |   |       |   |   \-- lectures/
|       |   |       |   |       +-- group1.ts
|       |   |       |   |       +-- group2.ts
|       |   |       |   |       +-- group3.ts
|       |   |       |   |       +-- group4.ts
|       |   |       |   |       \-- index.ts
|       |   |       |   +-- three/
|       |   |       |   |   +-- materials.ts
|       |   |       |   |   \-- scenes.ts
|       |   |       |   \-- types/
|       |   |       |       \-- lecture.ts
|       |   |       \-- AdditionalOrthodonticsLecture.tsx
|       |   +-- types/
|       |   |   \-- ortho.ts
|       |   +-- App.tsx
|       |   +-- index.css
|       |   +-- main.tsx
|       |   \-- navigation.ts
|       +-- .env.example
|       +-- .gitignore
|       +-- index.html
|       +-- metadata.json
|       +-- package-lock.json
|       +-- package.json
|       +-- README.md
|       +-- tsconfig.json
|       \-- vite.config.ts
+-- peidatiric-10-main/
|   \-- peidatiric-10-main/
|       +-- public/
|       |   \-- assets/
|       |       \-- pediatric-lectures/
|       |           +-- lecture-12-source.pdf
|       |           +-- lecture-13-source.pdf
|       |           +-- lecture-14-source.pdf
|       |           +-- lecture-15-source.pdf
|       |           +-- lecture-16-source.pdf
|       |           +-- lecture-17-source.pdf
|       |           +-- lecture-18-source.pdf
|       |           +-- lecture-19-source.pdf
|       |           +-- lecture-20-source.pdf
|       |           +-- lecture-21-source.pdf
|       |           +-- lecture-22-source.pdf
|       |           +-- lecture-23-source.pdf
|       |           +-- lecture-24-source.pdf
|       |           \-- lecture-25-source.pdf
|       +-- src/
|       |   +-- components/
|       |   |   +-- 3d/
|       |   |   |   +-- BehavioralClinic3D.tsx
|       |   |   |   +-- DentalLuxation3D.tsx
|       |   |   |   +-- PediatricArch3D.tsx
|       |   |   |   +-- SystemicPatient3D.tsx
|       |   |   |   \-- ToothTrauma3D.tsx
|       |   |   +-- brand/
|       |   |   |   +-- BrandHeader.tsx
|       |   |   |   \-- BrandLogo.tsx
|       |   |   +-- lectures/
|       |   |   |   +-- AdditionalPediatricLecture.tsx
|       |   |   |   +-- GrandRoundsQuiz.tsx
|       |   |   |   +-- Lec10LuxationAvulsion.tsx
|       |   |   |   +-- Lec11RootFracturesBurns.tsx
|       |   |   |   +-- Lec1Exam.tsx
|       |   |   |   +-- Lec2Intraoral.tsx
|       |   |   |   +-- Lec3Behavior.tsx
|       |   |   |   +-- Lec7TraumaExamFractures.tsx
|       |   |   |   +-- Lec8VitalPulpImmature.tsx
|       |   |   |   +-- Lec9ReactionsToTrauma.tsx
|       |   |   |   +-- LecSystemicSpecialNeeds.tsx
|       |   |   |   \-- PediatricSelfAssessment.tsx
|       |   |   +-- sandboxes2d/
|       |   |   |   +-- AnatomyMap2D.tsx
|       |   |   |   +-- CaseQuiz2D.tsx
|       |   |   |   +-- DecisionLab2D.tsx
|       |   |   |   +-- Sandbox2DRenderer.tsx
|       |   |   |   \-- Simulator2D.tsx
|       |   |   +-- three/
|       |   |   |   +-- builders/
|       |   |   |   |   +-- advances3D.ts
|       |   |   |   |   +-- dentalPrimitives.ts
|       |   |   |   |   +-- disturbancesAndBehavior3D.ts
|       |   |   |   |   +-- index.ts
|       |   |   |   |   \-- pharmacologyAndPerio3D.ts
|       |   |   |   \-- ThreeStage.tsx
|       |   |   \-- tools/
|       |   |       +-- AhaProphylaxisCalculator.tsx
|       |   |       +-- AvulsionEmergencyTimer.tsx
|       |   |       +-- BinetIqCalculator.tsx
|       |   |       +-- EllisDaveyExplorer.tsx
|       |   |       \-- PlateletRiskGauge.tsx
|       |   +-- data/
|       |   |   +-- lectures/
|       |   |   |   +-- disturbancesAndBehaviorData.ts
|       |   |   |   +-- index.ts
|       |   |   |   +-- pharmacologyAndPerioData.ts
|       |   |   |   \-- shcnAndAdvancesData.ts
|       |   |   \-- additionalPediatricTabs.ts
|       |   +-- types/
|       |   |   +-- index.ts
|       |   |   \-- lecture.ts
|       |   +-- utils/
|       |   |   \-- audio.ts
|       |   +-- App.tsx
|       |   +-- index.css
|       |   \-- main.tsx
|       +-- .env.example
|       +-- .gitignore
|       +-- index.html
|       +-- metadata.json
|       +-- package-lock.json
|       +-- package.json
|       +-- tsconfig.json
|       \-- vite.config.ts
+-- perio-1-2-3-4-5-6-7-8--main/
|   \-- perio-1-2-3-4-5-6-7-8--main/
|       +-- public/
|       |   +-- assets/
|       |   |   +-- periodontics-interactive/
|       |   |   |   +-- new_1_80f07bdd.pdf
|       |   |   |   +-- new_2_237efe0b.pdf
|       |   |   |   +-- new_3_2cfab8ee.pdf
|       |   |   |   +-- new_4_68a53d88.pdf
|       |   |   |   +-- new_5_6b4b82d6.pdf
|       |   |   |   +-- new_6_a0bfd245.pdf
|       |   |   |   +-- plastic_surgery_saif_a38f7b58.pdf
|       |   |   |   \-- surgery_1_saif_c0882ff8.pdf
|       |   |   \-- periodontology-lectures/
|       |   |       +-- lecture-09-dentine-hypersensitivity.pdf
|       |   |       +-- lecture-10-gingival-crevicular-fluid.pdf
|       |   |       +-- lecture-11-controlled-release-antimicrobials.pdf
|       |   |       +-- lecture-12-periodontal-epidemiology.pdf
|       |   |       +-- lecture-13-mucosa-implant-interface.pdf
|       |   |       +-- lecture-14-furcation-therapy-part-ii.pdf
|       |   |       \-- lecture-15-tooth-mobility.pdf
|       |   +-- periodontics-mechanics.css
|       |   \-- periodontics-mechanics.html
|       +-- src/
|       |   +-- additionalPeriodontology/
|       |   |   +-- components/
|       |   |   |   +-- KnowledgeCheck.tsx
|       |   |   |   +-- SandboxShell.tsx
|       |   |   |   \-- ThreeViewport.tsx
|       |   |   +-- data/
|       |   |   |   \-- lectures.ts
|       |   |   +-- lectures/
|       |   |   |   +-- lecture-01/
|       |   |   |   |   \-- Lecture01.tsx
|       |   |   |   +-- lecture-02/
|       |   |   |   |   \-- Lecture02.tsx
|       |   |   |   +-- lecture-03/
|       |   |   |   |   \-- Lecture03.tsx
|       |   |   |   +-- lecture-04/
|       |   |   |   |   \-- Lecture04.tsx
|       |   |   |   +-- lecture-05/
|       |   |   |   |   \-- Lecture05.tsx
|       |   |   |   +-- lecture-06/
|       |   |   |   |   \-- Lecture06.tsx
|       |   |   |   \-- lecture-07/
|       |   |   |       \-- Lecture07.tsx
|       |   |   +-- three/
|       |   |   |   \-- dentalMaterials.ts
|       |   |   +-- types/
|       |   |   |   \-- lecture.ts
|       |   |   \-- lectureTabs.ts
|       |   +-- components/
|       |   |   +-- boneLoss/
|       |   |   |   +-- AIPeriodontology.tsx
|       |   |   |   +-- BoneLoss3DCanvas.tsx
|       |   |   |   +-- BoneLossMaster.tsx
|       |   |   |   +-- ComparisonMode.tsx
|       |   |   |   +-- DefectSimulator.tsx
|       |   |   |   +-- FurcationModule.tsx
|       |   |   |   +-- InteractiveLecture.tsx
|       |   |   |   +-- OsseousMorphology.tsx
|       |   |   |   +-- Periodontal3DCrossSection.tsx
|       |   |   |   +-- QuizModule.tsx
|       |   |   |   +-- RapidReview.tsx
|       |   |   |   \-- types.ts
|       |   |   +-- cpg/
|       |   |   |   +-- CpgCaseWalkthrough.tsx
|       |   |   |   +-- CpgCrossSection2D.tsx
|       |   |   |   +-- CpgDecisionTree2D.tsx
|       |   |   |   +-- CpgGuidelineMaster.tsx
|       |   |   |   +-- CpgQuizModule.tsx
|       |   |   |   \-- CpgStepViewer3D.tsx
|       |   |   +-- furcation/
|       |   |   |   +-- Furcation3DViewer.tsx
|       |   |   |   +-- FurcationAnatomy2D.tsx
|       |   |   |   +-- FurcationCases.tsx
|       |   |   |   +-- FurcationMaster.tsx
|       |   |   |   \-- FurcationQuizModule.tsx
|       |   |   +-- medComp/
|       |   |   |   +-- MedCompCases.tsx
|       |   |   |   +-- MedCompClinicalMatrix2D.tsx
|       |   |   |   +-- MedCompQuizModule.tsx
|       |   |   |   +-- MedicallyCompromised3D.tsx
|       |   |   |   \-- MedicallyCompromisedMaster.tsx
|       |   |   +-- AdditionalPeriodontologyLecture.tsx
|       |   |   +-- AnatomyQuizModal.tsx
|       |   |   +-- BoardQuizModule.tsx
|       |   |   +-- BrandLogo.tsx
|       |   |   +-- ClinicalCasesModule.tsx
|       |   |   +-- ClinicalExamSimulator.tsx
|       |   |   +-- ComparisonModeModal.tsx
|       |   |   +-- DentalLaboratory.tsx
|       |   |   +-- GuidedLessonModal.tsx
|       |   |   +-- InteractivePanoramicCorrelator.tsx
|       |   |   +-- InteractivePeriodonticsLecture.tsx
|       |   |   +-- InteractiveTimelinePlanner.tsx
|       |   |   +-- MultiToothSandbox.tsx
|       |   |   +-- Navbar.tsx
|       |   |   +-- NumberedLectureBar.tsx
|       |   |   +-- PeriodonticsByKareemTab.tsx
|       |   |   +-- PermanentOdontogram.tsx
|       |   |   +-- StageIV3DViewer.tsx
|       |   |   +-- StagingGradingCalculator.tsx
|       |   |   +-- StudentDashboard.tsx
|       |   |   +-- StudentProgressTracker.tsx
|       |   |   +-- ThreeBopViewer.tsx
|       |   |   +-- ThreeFurcationSimulator.tsx
|       |   |   +-- ThreeMobilitySimulator.tsx
|       |   |   +-- ThreePeriodontalSandbox.tsx
|       |   |   +-- ThreePlaqueViewer.tsx
|       |   |   +-- ToothInfoPanel.tsx
|       |   |   +-- ToothViewer3D.tsx
|       |   |   +-- TreatmentPlanningModule.tsx
|       |   |   +-- VisualMechanicsLab.tsx
|       |   |   \-- VisualMechanicsPeriodontics.tsx
|       |   +-- data/
|       |   |   +-- curriculumData.ts
|       |   |   \-- permanentTeethData.ts
|       |   +-- interactivePeriodontics/
|       |   |   +-- components/
|       |   |   |   +-- three/
|       |   |   |   |   +-- dentalAnatomy.ts
|       |   |   |   |   \-- ThreeStage.tsx
|       |   |   |   +-- ui/
|       |   |   |   |   \-- SandboxShell.tsx
|       |   |   |   +-- ClinicalDisclaimer.tsx
|       |   |   |   \-- QuizPanel.tsx
|       |   |   +-- data/
|       |   |   |   \-- lecturesMeta.ts
|       |   |   +-- lectures/
|       |   |   |   +-- Lecture01WoundHealing.tsx
|       |   |   |   +-- Lecture02OcclusalTrauma.tsx
|       |   |   |   +-- Lecture03RegenerationGtr.tsx
|       |   |   |   +-- Lecture04SurgicalFlaps.tsx
|       |   |   |   +-- Lecture05SuturingDressings.tsx
|       |   |   |   +-- Lecture06PlasticSurgery.tsx
|       |   |   |   +-- Lecture07SmileDepigmentation.tsx
|       |   |   |   \-- Lecture08PeriImplant.tsx
|       |   |   +-- types/
|       |   |   |   \-- lecture.ts
|       |   |   \-- lectureTabs.ts
|       |   +-- types/
|       |   |   \-- periodontics.ts
|       |   +-- utils/
|       |   |   \-- dentalAnatomy3D.ts
|       |   +-- App.tsx
|       |   +-- index.css
|       |   \-- main.tsx
|       +-- .env.example
|       +-- .gitignore
|       +-- index.html
|       +-- metadata.json
|       +-- package-lock.json
|       +-- package.json
|       +-- tsconfig.json
|       \-- vite.config.ts
+-- prevention-1-9--main/
|   \-- prevention-1-9--main/
|       +-- public/
|       |   +-- assets/
|       |   |   \-- aistudio/
|       |   |       +-- lec_11_6f294360.pdf
|       |   |       +-- lec_12_dc66dcf9.pdf
|       |   |       +-- lec_13_8990df40.pdf
|       |   |       +-- lec_14_4349f029.pdf
|       |   |       +-- lec_15_819d3196.pdf
|       |   |       +-- lec_16_179ebe1d.pdf
|       |   |       +-- lec_17_e85e8b17.pdf
|       |   |       +-- lec_18_1d36785d.pdf
|       |   |       +-- lec_20_68b7e255.pdf
|       |   |       +-- lec_21_b27a2e72.pdf
|       |   |       +-- lec_22_4c2daf0a.pdf
|       |   |       +-- lec_23_604b4616.pdf
|       |   |       +-- lec_24_82dad501.pdf
|       |   |       +-- lec_25_df91297b.pdf
|       |   |       +-- lec19_1c3952f2.pdf
|       |   |       \-- lect__10_4c0ca8c9.pdf
|       |   \-- favicon.svg
|       +-- src/
|       |   +-- components/
|       |   |   +-- sandboxes2d/
|       |   |   |   +-- Sandbox2DPrimitives.tsx
|       |   |   |   +-- Sandbox2DRenderer.tsx
|       |   |   |   +-- SandboxesLec10to13.tsx
|       |   |   |   +-- SandboxesLec14to17.tsx
|       |   |   |   +-- SandboxesLec18to21.tsx
|       |   |   |   \-- SandboxesLec22to25.tsx
|       |   |   +-- three/
|       |   |   |   +-- buildersBiofilmAndHygiene.ts
|       |   |   |   +-- buildersSystemicAndEcology.ts
|       |   |   |   +-- buildersToothAndLaser.ts
|       |   |   |   +-- sceneMaterials.ts
|       |   |   |   \-- ThreeSandboxViewport.tsx
|       |   |   +-- visuals/
|       |   |   |   +-- 2d/
|       |   |   |   |   +-- Lec1Visuals.tsx
|       |   |   |   |   +-- Lec2Visuals.tsx
|       |   |   |   |   +-- Lec3Visuals.tsx
|       |   |   |   |   +-- Lec4Visuals.tsx
|       |   |   |   |   +-- Lec5Visuals.tsx
|       |   |   |   |   +-- Lec6Visuals.tsx
|       |   |   |   |   +-- Lec7Visuals.tsx
|       |   |   |   |   +-- Lec8Visuals.tsx
|       |   |   |   |   \-- Lec9Visuals.tsx
|       |   |   |   \-- 3d/
|       |   |   |       +-- BiofilmStephan3D.tsx
|       |   |   |       +-- DentalImplant3D.tsx
|       |   |   |       +-- FluorideCrystal3D.tsx
|       |   |   |       +-- HealthDimensions3D.tsx
|       |   |   |       +-- MinimalInvasive3D.tsx
|       |   |   |       +-- Organogenesis3D.tsx
|       |   |   |       +-- PeriodontalPocket3D.tsx
|       |   |   |       +-- SealantProcedure3D.tsx
|       |   |   |       \-- SweetenersBiofilm3D.tsx
|       |   |   +-- BrandHeader.tsx
|       |   |   +-- BrandLogo.tsx
|       |   |   +-- ClinicalPearlsModal.tsx
|       |   |   +-- LectureDrawer.tsx
|       |   |   +-- LectureQuiz.tsx
|       |   |   +-- LectureWorkspace.tsx
|       |   |   +-- PlatformHeader.tsx
|       |   |   +-- QuizPanel.tsx
|       |   |   +-- SearchModal.tsx
|       |   |   \-- ThreeCanvasContainer.tsx
|       |   +-- data/
|       |   |   +-- curriculum.ts
|       |   |   +-- lectures.ts
|       |   |   +-- lectures10to17.ts
|       |   |   +-- lectures18to25.ts
|       |   |   \-- lecturesData.ts
|       |   +-- types/
|       |   |   +-- dental.ts
|       |   |   \-- lecture.ts
|       |   +-- utils/
|       |   |   \-- student-facing-label.ts
|       |   +-- App.tsx
|       |   +-- index.css
|       |   \-- main.tsx
|       +-- .env.example
|       +-- .gitignore
|       +-- index.html
|       +-- metadata.json
|       +-- package-lock.json
|       +-- package.json
|       +-- tsconfig.json
|       \-- vite.config.ts
+-- pros-main/
|   +-- pros-main/
|   |   \-- src/
|   +-- public/
|   |   \-- assets/
|   |       +-- aistudio/
|   |       |   +-- ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png
|   |       |   +-- prosthodontic_1_3ee1212e.pdf
|   |       |   +-- prosthodontic_2_7f957f19.pdf
|   |       |   \-- prosthodontic_3_61155c75.pdf
|   |       +-- prostho-atlas/
|   |       |   +-- pros_11_8ae85f39.pdf
|   |       |   +-- pros_12_ace8d69e.pdf
|   |       |   +-- pros_13_and_14_bf1498f3.pdf
|   |       |   +-- pros_15_dc1e99a6.pdf
|   |       |   +-- pros_16_fcd7780a.pdf
|   |       |   +-- pros_17_f3e8bf7b.pdf
|   |       |   +-- pros_18_45d6dd2a.pdf
|   |       |   +-- pros_19_1504bd69.pdf
|   |       |   +-- pros_20_0a6171df.pdf
|   |       |   +-- pros_21_5e15d31f.pdf
|   |       |   +-- pros_22_7f48eae6.pdf
|   |       |   \-- pros_23_a359145b.pdf
|   |       \-- prostho-studio/
|   |           +-- pros_4_website_2fa347ec.pdf
|   |           +-- pros_5_website_7589ac99.pdf
|   |           +-- pros_6_website_5f6a27ef.pdf
|   |           +-- pros_7_and_8_website_43ed1976.pdf
|   |           \-- pros_9_and_10_website_a6e40e0e.pdf
|   +-- src/
|   |   +-- components/
|   |   |   +-- InteractiveQuizDeck.tsx
|   |   |   +-- LectureLayout.tsx
|   |   |   +-- PrecisionLogo.tsx
|   |   |   +-- SandboxCard.tsx
|   |   |   \-- ThreeViewport.tsx
|   |   +-- data/
|   |   |   \-- lecturesCatalog.ts
|   |   +-- lectures/
|   |   |   +-- simulation-studio/
|   |   |   |   +-- components/
|   |   |   |   |   +-- ChallengeQuizSection.tsx
|   |   |   |   |   +-- ClinicalCasesSection.tsx
|   |   |   |   |   +-- ConceptSection.tsx
|   |   |   |   |   +-- HeroScene.tsx
|   |   |   |   |   +-- PrecisionLogo.tsx
|   |   |   |   |   +-- ProgressModal.tsx
|   |   |   |   |   +-- StoryboardBlueprintSection.tsx
|   |   |   |   |   +-- ThreeDProsthoSandbox.tsx
|   |   |   |   |   +-- TopNav.tsx
|   |   |   |   |   \-- TwoDSandboxes.tsx
|   |   |   |   +-- data/
|   |   |   |   |   +-- lectures.ts
|   |   |   |   |   +-- lecturesPart1.ts
|   |   |   |   |   \-- lecturesPart2.ts
|   |   |   |   +-- tests/
|   |   |   |   |   +-- run.mjs
|   |   |   |   |   \-- suite.tsx
|   |   |   |   +-- types/
|   |   |   |   |   \-- prosthodontics.ts
|   |   |   |   +-- utils/
|   |   |   |   |   +-- assets.ts
|   |   |   |   |   +-- progress.ts
|   |   |   |   |   +-- resources.ts
|   |   |   |   |   \-- webglModels.ts
|   |   |   |   +-- App.tsx
|   |   |   |   +-- index.css
|   |   |   |   +-- index.ts
|   |   |   |   \-- README.md
|   |   |   +-- Lec11Retention.tsx
|   |   |   +-- Lec12StabilitySupport.tsx
|   |   |   +-- Lec13_14RRR.tsx
|   |   |   +-- Lec15Occlusion.tsx
|   |   |   +-- Lec16Esthetics.tsx
|   |   |   +-- Lec17Implantology.tsx
|   |   |   +-- Lec18CopyDenture.tsx
|   |   |   +-- Lec19ImplantMaterials.tsx
|   |   |   +-- Lec20Overdentures.tsx
|   |   |   +-- Lec21Attachments.tsx
|   |   |   +-- Lec22Geriatric.tsx
|   |   |   \-- Lec23NeutralZone.tsx
|   |   +-- provided-lectures/
|   |   |   +-- components/
|   |   |   |   +-- three/
|   |   |   |   |   +-- dentalGeometry.ts
|   |   |   |   |   +-- dentalMaterials.ts
|   |   |   |   |   \-- ThreeViewport.tsx
|   |   |   |   +-- BrandMark.tsx
|   |   |   |   \-- SandboxShell.tsx
|   |   |   +-- data/
|   |   |   |   \-- clinicalConceptQuestions.ts
|   |   |   +-- lectures/
|   |   |   |   +-- lecture1/
|   |   |   |   |   +-- AcpWorksheet2D.tsx
|   |   |   |   |   +-- AtwoodBoneLoss2D.tsx
|   |   |   |   |   +-- Lecture1View.tsx
|   |   |   |   |   +-- MandibleResorption3D.tsx
|   |   |   |   |   +-- MaxillaMorphology3D.tsx
|   |   |   |   |   +-- MaxillomandibularCases2D.tsx
|   |   |   |   |   \-- PanoramicCaliper2D.tsx
|   |   |   |   +-- lecture2/
|   |   |   |   |   +-- ClassIIAnterior2D.tsx
|   |   |   |   |   +-- ClassIIIAnterior2D.tsx
|   |   |   |   |   +-- CrossArchInterchange3D.tsx
|   |   |   |   |   +-- FmaNeutralZone2D.tsx
|   |   |   |   |   +-- JawRelationsQuiz2D.tsx
|   |   |   |   |   +-- Lecture2View.tsx
|   |   |   |   |   \-- ResorptionVectors3D.tsx
|   |   |   |   \-- lecture3/
|   |   |   |       +-- ForceFrenalBiomechanics2D.tsx
|   |   |   |       +-- KellySyndrome3D.tsx
|   |   |   |       +-- Lecture3View.tsx
|   |   |   |       +-- OcclusalModification2D.tsx
|   |   |   |       +-- SingleDentureMaterials3D.tsx
|   |   |   |       +-- SingleDentureWorkflow2D.tsx
|   |   |   |       \-- ToothMaterialMatrix2D.tsx
|   |   |   +-- types/
|   |   |   |   \-- lecture.ts
|   |   |   +-- App.tsx
|   |   |   +-- index.css
|   |   |   \-- main.tsx
|   |   +-- types/
|   |   |   \-- lecture.ts
|   |   +-- utils/
|   |   |   +-- dentalGeometry.ts
|   |   |   \-- student-facing-copy.ts
|   |   +-- App.tsx
|   |   +-- index.css
|   |   +-- main.tsx
|   |   +-- prosthodontics-interactions.css
|   |   \-- SubjectApp.tsx
|   +-- .env.example
|   +-- .gitignore
|   +-- index.html
|   +-- metadata.json
|   +-- package-lock.json
|   +-- package.json
|   +-- README.md
|   +-- tsconfig.json
|   \-- vite.config.ts
+-- scripts/
|   +-- scripts/
|   +-- build-pages.mjs
|   +-- crown.browser.test.mjs
|   +-- dental-scope.browser.test.mjs
|   +-- dependency-fixes.mjs
|   +-- dependency-fixes.test.mjs
|   +-- endodontics-additional.browser.test.mjs
|   +-- endodontics-curriculum.browser.test.mjs
|   +-- endodontics.browser.test.mjs
|   +-- landing.css
|   +-- lecture-directory.d.ts
|   +-- lecture-directory.js
|   +-- list-repository.mjs
|   +-- module-source.mjs
|   +-- module-source.test.mjs
|   +-- modules.json
|   +-- oral-medicine.browser.test.mjs
|   +-- oral-surgery-studios.browser.test.mjs
|   +-- orthodontics-studio.browser.test.mjs
|   +-- orthodontics.browser.test.mjs
|   +-- package-lock.json
|   +-- package.json
|   +-- pages.test.mjs
|   +-- pediatric-dentistry.browser.test.mjs
|   +-- periodontics.browser.test.mjs
|   +-- precision-lecture-shell.d.ts
|   +-- precision-lecture-shell.js
|   +-- prepare-modules.py
|   +-- prevention.browser.test.mjs
|   +-- preview-server.mjs
|   +-- prosthodontics.browser.test.mjs
|   +-- run-browser-test.mjs
|   +-- specialty-shell.browser.test.mjs
|   +-- student-title-sanitizer.ts
|   +-- student-ui-runtime.js
|   +-- student-ui-standards.css
|   +-- subjects.browser.test.mjs
|   +-- vite-pages-options.mjs
|   \-- vite-pages-options.test.mjs
+-- .gitignore
+-- brand-mark.svg
+-- DEPLOYMENT.md
+-- index.html
+-- lunch.js
+-- README.md
+-- REPOSITORY_CONTENTS.md
+-- site.css
+-- subject-page.html
+-- subject.html
+-- subjects.json
\-- theme.js
```
