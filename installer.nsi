; Finance Tracker NSIS Installer
; Simple Next-Next installer

!include "MUI2.nsh"

Name "Finance Tracker"
OutFile "dist\Finance-Tracker-Setup.exe"
InstallDir "$PROGRAMFILES\Finance Tracker"
RequestExecutionLevel admin

!define MUI_ABORTWARNING

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "LICENSE.electron.txt"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

Section ""
  SetOutPath "$INSTDIR"
  File /r "dist\win-unpacked\*.*"
  
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  
  CreateShortcut "$SMPROGRAMS\Finance Tracker.lnk" "$INSTDIR\Finance Tracker.exe"
  CreateShortcut "$DESKTOP\Finance Tracker.lnk" "$INSTDIR\Finance Tracker.exe"
  
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinanceTracker" "DisplayName" "Finance Tracker"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinanceTracker" "UninstallString" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinanceTracker" "DisplayIcon" "$INSTDIR\Finance Tracker.exe"
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Finance Tracker.lnk"
  Delete "$SMPROGRAMS\Finance Tracker.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinanceTracker"
SectionEnd
