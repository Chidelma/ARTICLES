package main

// @TestSetup
type ArticlesTestSetup struct{}

func (ArticlesTestSetup) Configure(execution *BehaviorExecution) (*BehaviorConfiguration, error) {
	return NewBehaviorConfiguration(), nil
}
