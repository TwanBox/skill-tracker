from django.contrib import admin
from .models import Employee, Skill, Assessment


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']


@admin.register(Assessment)
class AssessmentAdmin(admin.ModelAdmin):
    list_display = ['employee', 'skill', 'score', 'date']
    list_filter = ['employee', 'skill', 'score']